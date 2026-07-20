import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { generateLearningRouteResponseSchema } from "../lib/domain/learning/schemas";
import {
  kubernetesLearningProfile,
  kubernetesLearningRoute,
} from "../lib/domain/learning/fixtures/kubernetes";
import {
  ADAPTIVE_LEARNING_ROUTE_OPENAI_CONFIG,
  OPENAI_TIMEOUT_MS,
} from "../lib/server/openai/operation-config";
import {
  buildStructuredOpenAiRequestBody,
  OpenAiRequestError,
  requestStructuredOpenAiOutput,
  type StructuredOutputRequest,
} from "../lib/server/openai/responses";

const originalApiKey = process.env.OPENAI_API_KEY;
const originalModel = process.env.OPENAI_MODEL;
const originalConsoleInfo = console.info;

afterEach(() => {
  if (originalApiKey === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = originalApiKey;
  if (originalModel === undefined) delete process.env.OPENAI_MODEL;
  else process.env.OPENAI_MODEL = originalModel;
  console.info = originalConsoleInfo;
});

const baseRequest: StructuredOutputRequest = {
  operation: "test_operation",
  input: [{ role: "developer", content: "Return structured test data." }],
  schemaName: "test_schema",
  jsonSchema: {
    type: "object",
    properties: { ok: { type: "boolean" } },
    required: ["ok"],
    additionalProperties: false,
  },
  maxOutputTokens: 100,
  timeoutMs: 1_000,
};

function generatedResponseWithSprintCount(count: number) {
  const route = structuredClone(kubernetesLearningRoute);
  route.sprints = Array.from({ length: count }, (_, index) => ({
    ...structuredClone(kubernetesLearningRoute.sprints[index % kubernetesLearningRoute.sprints.length]),
    id: `generated-sprint-${index + 1}`,
    order: index + 1,
    status: index === 0 ? "active" as const : "locked" as const,
  }));
  return { profile: structuredClone(kubernetesLearningProfile), route };
}

describe("OpenAI operation configuration", { concurrency: false }, () => {
  test("uses a 120 second timeout for adaptive route generation", () => {
    assert.equal(ADAPTIVE_LEARNING_ROUTE_OPENAI_CONFIG.timeoutMs, 120_000);
  });

  test("keeps the diagnostic timeout at 30 seconds", () => {
    assert.equal(OPENAI_TIMEOUT_MS.diagnosticQuestions, 30_000);
  });

  test("keeps the evidence evaluation timeout at 45 seconds", () => {
    assert.equal(OPENAI_TIMEOUT_MS.evidenceEvaluation, 45_000);
  });

  test("limits adaptive route output to 8000 tokens", () => {
    assert.equal(ADAPTIVE_LEARNING_ROUTE_OPENAI_CONFIG.maxOutputTokens, 8_000);
  });

  test("uses low reasoning effort and low text verbosity only when requested", () => {
    assert.equal(ADAPTIVE_LEARNING_ROUTE_OPENAI_CONFIG.reasoningEffort, "low");
    assert.equal(ADAPTIVE_LEARNING_ROUTE_OPENAI_CONFIG.textVerbosity, "low");
  });

  test("builds a Responses API body with strict structured output", () => {
    const body = buildStructuredOpenAiRequestBody({
      ...baseRequest,
      ...ADAPTIVE_LEARNING_ROUTE_OPENAI_CONFIG,
    }, "gpt-5.6");

    assert.equal(body.model, "gpt-5.6");
    assert.equal(body.max_output_tokens, 8_000);
    assert.deepEqual(body.reasoning, { effort: "low" });
    assert.deepEqual(body.text, {
      verbosity: "low",
      format: {
        type: "json_schema",
        name: "test_schema",
        strict: true,
        schema: baseRequest.jsonSchema,
      },
    });
  });

  test("does not add reasoning or verbosity to other operations", () => {
    const body = buildStructuredOpenAiRequestBody(baseRequest, "gpt-5.6");
    assert.equal("reasoning" in body, false);
    assert.equal("verbosity" in (body.text as Record<string, unknown>), false);
  });
});

describe("compact generated route contract", { concurrency: false }, () => {
  test("accepts four generated sprints", () => {
    assert.equal(generateLearningRouteResponseSchema.safeParse(generatedResponseWithSprintCount(4)).success, true);
  });

  test("rejects more than four generated sprints", () => {
    assert.equal(generateLearningRouteResponseSchema.safeParse(generatedResponseWithSprintCount(5)).success, false);
  });

  test("rejects more than three activities in a generated sprint", () => {
    const response = generatedResponseWithSprintCount(3);
    response.route.sprints[0].activities.push(
      structuredClone(response.route.sprints[0].activities[0]),
      structuredClone(response.route.sprints[0].activities[1]),
    );
    assert.equal(generateLearningRouteResponseSchema.safeParse(response).success, false);
  });

  test("rejects oversized generated profile lists", () => {
    const response = generatedResponseWithSprintCount(3);
    response.profile.diagnostic.strengths = ["one", "two", "three", "four", "five"];
    assert.equal(generateLearningRouteResponseSchema.safeParse(response).success, false);
  });

  test("rejects more than four rubric criteria", () => {
    const response = generatedResponseWithSprintCount(3);
    const criterion = response.route.sprints[0].challenge.rubric[0];
    response.route.sprints[0].challenge.rubric = Array.from({ length: 5 }, (_, index) => ({
      ...structuredClone(criterion),
      id: `criterion-${index + 1}`,
      weight: 20,
    }));
    assert.equal(generateLearningRouteResponseSchema.safeParse(response).success, false);
  });
});

describe("Responses API completion handling and telemetry", { concurrency: false }, () => {
  test("classifies an incomplete response before trying to parse output JSON", async () => {
    process.env.OPENAI_API_KEY = "test-api-key";
    const fetchImplementation: typeof fetch = async () => new Response(JSON.stringify({
      id: "resp_incomplete",
      status: "incomplete",
      incomplete_details: { reason: "max_output_tokens" },
      output: [],
    }), { status: 200, headers: { "x-request-id": "req-incomplete" } });

    await assert.rejects(
      requestStructuredOpenAiOutput({ ...baseRequest, fetchImplementation }),
      (error) => error instanceof OpenAiRequestError
        && error.category === "incomplete_response"
        && error.telemetry?.incompleteReason === "max_output_tokens"
        && !error.publicMessage.includes("test-api-key"),
    );
  });

  test("logs safe success telemetry with token usage", async () => {
    const secret = "secret-api-key-never-log";
    const promptMarker = "private-prompt-never-log";
    process.env.OPENAI_API_KEY = secret;
    process.env.OPENAI_MODEL = "gpt-5.6";
    const logEntries: unknown[][] = [];
    console.info = (...values: unknown[]) => { logEntries.push(values); };
    const fetchImplementation: typeof fetch = async () => new Response(JSON.stringify({
      id: "resp_complete",
      status: "completed",
      model: "gpt-5.6",
      output_text: JSON.stringify({ ok: true }),
      usage: {
        input_tokens: 120,
        output_tokens: 40,
        output_tokens_details: { reasoning_tokens: 10 },
        total_tokens: 160,
      },
    }), { status: 200, headers: { "x-request-id": "req-complete" } });

    const result = await requestStructuredOpenAiOutput({
      ...baseRequest,
      input: [{ role: "user", content: promptMarker }],
      fetchImplementation,
    });
    const serializedLogs = JSON.stringify(logEntries);

    assert.deepEqual(result.output, { ok: true });
    assert.equal(serializedLogs.includes(secret), false);
    assert.equal(serializedLogs.includes(promptMarker), false);
    assert.equal(serializedLogs.includes("Authorization"), false);
    assert.match(serializedLogs, /req-complete/);
    assert.match(serializedLogs, /reasoningTokens/);
    assert.match(serializedLogs, /160/);
  });
});
