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
        { error: "Has enviado demasiadas evaluaciones. Espera un momento antes de reintentar.", code: "AI_USAGE_LIMIT" },
        { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "La solicitud no contiene JSON válido.", code: "INVALID_INPUT" }, { status: 400 });
    }

    const input = evaluateEvidenceRequestSchema.safeParse(body);
    if (!input.success) {
      return NextResponse.json({ error: "La evidencia o el sprint no cumplen el contrato de evaluación.", code: "INVALID_INPUT" }, { status: 400 });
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
          "OpenAI generó una evaluación que no cumple la rúbrica esperada.",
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
          "No fue posible construir una recomendación adaptativa válida.",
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
      return NextResponse.json({ error: "No fue posible evaluar la evidencia. Inténtalo de nuevo.", code: "AI_UNAVAILABLE" }, { status: 500 });
    }
  };
}
