import { NextResponse } from "next/server";
import type { EvaluateEvidenceResponse } from "@/lib/domain/learning";
import {
  createAdaptationRecommendation,
  evaluateEvidenceRequestSchema,
  evaluateEvidenceResponseSchema,
  evaluationSchema,
  validateAndNormalizeEvaluation,
} from "@/lib/domain/learning";
import { buildEvidenceEvaluationPrompt } from "@/lib/server/learning/prompts";
import { checkInMemoryRateLimit } from "@/lib/server/rate-limit";
import {
  createOpenAiJsonSchema,
  getOpenAiClientErrorCode,
  logOpenAiFailure,
  OpenAiRequestError,
  requestStructuredOpenAiOutput,
} from "@/lib/server/openai/responses";
import { OPENAI_TIMEOUT_MS } from "@/lib/server/openai/operation-config";

const operation = "evaluate_learning_evidence";
const evaluationJsonSchema = createOpenAiJsonSchema(evaluationSchema);

type RequestStructuredOutput = typeof requestStructuredOpenAiOutput;
type RateLimitCheck = typeof checkInMemoryRateLimit;

type EvaluateEvidenceDependencies = {
  requestStructuredOutput?: RequestStructuredOutput;
  checkRateLimit?: RateLimitCheck;
};

function clientKey(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")?.trim()
    || "local-demo";
}

export function createEvaluateEvidenceHandler(dependencies: EvaluateEvidenceDependencies = {}) {
  const requestStructuredOutput = dependencies.requestStructuredOutput ?? requestStructuredOpenAiOutput;
  const checkRateLimit = dependencies.checkRateLimit ?? checkInMemoryRateLimit;

  return async function POST(request: Request) {
    const rateLimit = checkRateLimit(`evaluate-evidence:${clientKey(request)}`);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "You have submitted too many evaluations. Wait a moment before trying again.", code: "AI_USAGE_LIMIT" },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "The request does not contain valid JSON.", code: "INVALID_INPUT" }, { status: 400 });
    }

    const input = evaluateEvidenceRequestSchema.safeParse(body);
    if (!input.success) {
      return NextResponse.json({ error: "The evidence or sprint does not match the evaluation contract.", code: "INVALID_INPUT" }, { status: 400 });
    }

    try {
      const result = await requestStructuredOutput({
        operation,
        input: buildEvidenceEvaluationPrompt(input.data),
        schemaName: "learning_evidence_evaluation",
        jsonSchema: evaluationJsonSchema,
        maxOutputTokens: 6_000,
        timeoutMs: OPENAI_TIMEOUT_MS.evidenceEvaluation,
      });
      const normalized = validateAndNormalizeEvaluation(result.output, input.data.sprint.challenge);
      if (!normalized.success) {
        const error = new OpenAiRequestError(
          "schema_validation_failed",
          "OpenAI generated an evaluation that does not match the expected rubric.",
          502,
          200,
          result.requestId,
          result.telemetry,
        );
        logOpenAiFailure(operation, error, { validationReason: normalized.reason });
        return NextResponse.json({ error: error.publicMessage, code: getOpenAiClientErrorCode(error) }, { status: error.responseStatus });
      }

      if (normalized.scoreDifference >= 10) {
        console.warn("OpenAI evaluation score was normalized", {
          operation,
          requestId: result.requestId,
          declaredScore: normalized.declaredScore,
          calculatedScore: normalized.evaluation.score,
        });
      }

      const response: EvaluateEvidenceResponse = {
        evaluation: normalized.evaluation,
        adaptation: createAdaptationRecommendation(normalized.evaluation, input.data.sprint),
      };
      const validatedResponse = evaluateEvidenceResponseSchema.safeParse(response);
      if (!validatedResponse.success) {
        const error = new OpenAiRequestError(
          "schema_validation_failed",
          "Unable to build a valid adaptive recommendation.",
          502,
          200,
          result.requestId,
          result.telemetry,
        );
        logOpenAiFailure(operation, error);
        return NextResponse.json({ error: error.publicMessage, code: getOpenAiClientErrorCode(error) }, { status: error.responseStatus });
      }

      return NextResponse.json(validatedResponse.data);
    } catch (error) {
      if (error instanceof OpenAiRequestError) {
        logOpenAiFailure(operation, error, { evidenceLength: input.data.evidence.length });
        return NextResponse.json({ error: error.publicMessage, code: getOpenAiClientErrorCode(error) }, { status: error.responseStatus });
      }
      console.error("Evidence evaluation failed", { operation, category: "unexpected_error" });
      return NextResponse.json({ error: "Unable to evaluate the evidence. Try again.", code: "AI_UNAVAILABLE" }, { status: 500 });
    }
  };
}
