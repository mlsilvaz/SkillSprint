import { NextResponse } from "next/server";
import type { GenerateDiagnosticResponse } from "@/lib/domain/learning";
import { generateDiagnosticRequestSchema, generateDiagnosticResponseSchema } from "@/lib/domain/learning";
import { buildDiagnosticQuestionsPrompt } from "@/lib/server/learning/prompts";
import { validateDiagnosticQuestionsOutput } from "@/lib/server/learning/validation";
import { createOpenAiJsonSchema, getOpenAiClientErrorCode, logOpenAiFailure, OpenAiRequestError, requestStructuredOpenAiOutput } from "@/lib/server/openai/responses";
import { OPENAI_TIMEOUT_MS } from "@/lib/server/openai/operation-config";

const diagnosticJsonSchema = createOpenAiJsonSchema(generateDiagnosticResponseSchema);

export const runtime = "nodejs";
export const maxDuration = 45;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "La solicitud no contiene JSON válido.", code: "INVALID_INPUT" }, { status: 400 });
  }

  const input = generateDiagnosticRequestSchema.safeParse(body);
  if (!input.success) {
    return NextResponse.json({ error: "Completa el objetivo de aprendizaje con valores válidos.", code: "INVALID_INPUT" }, { status: 400 });
  }

  try {
    const result = await requestStructuredOpenAiOutput({
      operation: "generate_diagnostic_questions",
      input: buildDiagnosticQuestionsPrompt(input.data.goal),
      schemaName: "diagnostic_questions",
      jsonSchema: diagnosticJsonSchema,
      maxOutputTokens: 4000,
      timeoutMs: OPENAI_TIMEOUT_MS.diagnosticQuestions,
    });
    const validated = validateDiagnosticQuestionsOutput(result.output);
    if (!validated.success) {
      const error = new OpenAiRequestError("schema_validation_failed", "OpenAI generó preguntas que no cumplen la estructura esperada.", 502, 200, result.requestId, result.telemetry);
      logOpenAiFailure("generate_diagnostic_questions", error);
      return NextResponse.json({ error: error.publicMessage, code: getOpenAiClientErrorCode(error) }, { status: error.responseStatus });
    }

    const response: GenerateDiagnosticResponse = validated.data;
    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof OpenAiRequestError) {
      logOpenAiFailure("generate_diagnostic_questions", error);
      return NextResponse.json({ error: error.publicMessage, code: getOpenAiClientErrorCode(error) }, { status: error.responseStatus });
    }
    console.error("Diagnostic question generation failed", { category: "unexpected_error" });
    return NextResponse.json({ error: "No fue posible generar el diagnóstico. Inténtalo de nuevo.", code: "AI_UNAVAILABLE" }, { status: 500 });
  }
}
