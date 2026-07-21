import { NextResponse } from "next/server";
import type { GenerateLearningRouteResponse } from "@/lib/domain/learning";
import { generateLearningRouteRequestSchema, generateLearningRouteResponseSchema } from "@/lib/domain/learning";
import type { RouteRequest } from "@/lib/types";
import { legacyLearningRouteSchema, legacyRouteRequestSchema, buildLegacyLearningRoutePrompt, validateLegacyLearningRoute } from "@/lib/server/learning/legacy";
import { buildLearningRoutePrompt } from "@/lib/server/learning/prompts";
import { validateLearningRouteOutput } from "@/lib/server/learning/validation";
import { createOpenAiJsonSchema, getOpenAiClientErrorCode, logOpenAiFailure, OpenAiRequestError, requestStructuredOpenAiOutput } from "@/lib/server/openai/responses";
import { ADAPTIVE_LEARNING_ROUTE_OPENAI_CONFIG, OPENAI_TIMEOUT_MS } from "@/lib/server/openai/operation-config";

const adaptiveRouteJsonSchema = createOpenAiJsonSchema(generateLearningRouteResponseSchema);
const legacyRouteJsonSchema = createOpenAiJsonSchema(legacyLearningRouteSchema);

export const runtime = "nodejs";
export const maxDuration = 120;

function openAiErrorResponse(operation: string, error: unknown) {
  if (error instanceof OpenAiRequestError) {
    logOpenAiFailure(operation, error);
    return NextResponse.json({ error: error.publicMessage, code: getOpenAiClientErrorCode(error) }, { status: error.responseStatus });
  }
  console.error("Learning route generation failed", { operation, category: "unexpected_error" });
  return NextResponse.json({ error: "Unable to generate the route. Try again.", code: "AI_UNAVAILABLE" }, { status: 500 });
}

async function generateAdaptiveRoute(input: ReturnType<typeof generateLearningRouteRequestSchema.parse>) {
  const operation = "generate_adaptive_learning_route";
  const createdAt = new Date().toISOString();
  try {
    const result = await requestStructuredOpenAiOutput({
      operation,
      input: buildLearningRoutePrompt(input, createdAt),
      schemaName: "adaptive_learning_route",
      jsonSchema: adaptiveRouteJsonSchema,
      ...ADAPTIVE_LEARNING_ROUTE_OPENAI_CONFIG,
    });
    const validated = validateLearningRouteOutput(result.output, input, createdAt);
    if (!validated.success) {
      const error = new OpenAiRequestError("schema_validation_failed", "OpenAI generated a diagnostic or route that does not match the expected structure.", 502, 200, result.requestId, result.telemetry);
      logOpenAiFailure(operation, error);
      return NextResponse.json({ error: error.publicMessage, code: getOpenAiClientErrorCode(error) }, { status: error.responseStatus });
    }

    const response: GenerateLearningRouteResponse = validated.data;
    return NextResponse.json(response);
  } catch (error) {
    return openAiErrorResponse(operation, error);
  }
}

async function generateLegacyRoute(input: RouteRequest) {
  const operation = "generate_legacy_learning_route";
  try {
    const result = await requestStructuredOpenAiOutput({
      operation,
      input: buildLegacyLearningRoutePrompt(input),
      schemaName: "legacy_learning_route",
      jsonSchema: legacyRouteJsonSchema,
      maxOutputTokens: Math.min(12_000, input.durationDays * 420),
      timeoutMs: OPENAI_TIMEOUT_MS.legacyLearningRoute,
    });
    const route = validateLegacyLearningRoute(result.output, input);
    if (!route) {
      const error = new OpenAiRequestError("schema_validation_failed", "OpenAI generated a route that does not match the expected structure.", 502, 200, result.requestId, result.telemetry);
      logOpenAiFailure(operation, error);
      return NextResponse.json({ error: error.publicMessage, code: getOpenAiClientErrorCode(error) }, { status: error.responseStatus });
    }
    return NextResponse.json({ route, source: "ai" as const });
  } catch (error) {
    return openAiErrorResponse(operation, error);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The request does not contain valid JSON.", code: "INVALID_INPUT" }, { status: 400 });
  }

  const adaptiveRequest = generateLearningRouteRequestSchema.safeParse(body);
  if (adaptiveRequest.success) return generateAdaptiveRoute(adaptiveRequest.data);

  const legacyRequest = legacyRouteRequestSchema.safeParse(body);
  if (legacyRequest.success) return generateLegacyRoute(legacyRequest.data);

  return NextResponse.json({ error: "The request does not match the route generation contract.", code: "INVALID_INPUT" }, { status: 400 });
}
