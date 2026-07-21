import { z } from "zod";

export const OPENAI_RESPONSES_ENDPOINT = "https://api.openai.com/v1/responses";

export type OpenAiInputMessage = {
  role: "developer" | "user";
  content: string;
};

export type OpenAiFailureCategory =
  | "missing_api_key"
  | "timeout"
  | "network_error"
  | "http_error"
  | "invalid_response_json"
  | "incomplete_response"
  | "missing_output"
  | "invalid_generated_json"
  | "schema_validation_failed";

export type OpenAiClientErrorCode =
  | "AI_TIMEOUT"
  | "AI_NOT_CONFIGURED"
  | "AI_USAGE_LIMIT"
  | "AI_UNAVAILABLE"
  | "AI_INVALID_RESPONSE";

export class OpenAiRequestError extends Error {
  constructor(
    public readonly category: OpenAiFailureCategory,
    public readonly publicMessage: string,
    public readonly responseStatus: number,
    public readonly openAiStatus?: number,
    public readonly requestId?: string,
    public readonly telemetry?: OpenAiTelemetry,
  ) {
    super(category);
    this.name = "OpenAiRequestError";
  }
}

export type OpenAiTelemetry = {
  model: string;
  durationMs: number;
  status?: number;
  requestId?: string;
  responseStatus?: string;
  incompleteReason?: string;
  inputTokens?: number;
  outputTokens?: number;
  reasoningTokens?: number;
  totalTokens?: number;
};

export function extractOpenAiOutputText(response: unknown): string | null {
  if (!response || typeof response !== "object") return null;
  const data = response as { output_text?: unknown; output?: unknown };
  if (typeof data.output_text === "string" && data.output_text.trim()) return data.output_text;
  if (!Array.isArray(data.output)) return null;

  for (const output of data.output) {
    if (!output || typeof output !== "object") continue;
    const content = (output as { content?: unknown }).content;
    if (!Array.isArray(content)) continue;
    for (const item of content) {
      if (!item || typeof item !== "object") continue;
      const text = (item as { text?: unknown }).text;
      if (typeof text === "string" && text.trim()) return text;
    }
  }

  return null;
}

export function parseOpenAiJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new OpenAiRequestError("invalid_generated_json", "OpenAI generó contenido que no es JSON válido.", 502);
  }
}

export function mapOpenAiHttpError(status: number): { message: string; responseStatus: number } {
  if (status === 400) return { message: "OpenAI rechazó la solicitud por ser inválida o incompatible.", responseStatus: 502 };
  if (status === 401) return { message: "La API key de OpenAI es inválida o no está autorizada.", responseStatus: 502 };
  if (status === 429) return { message: "OpenAI rechazó la solicitud por cuota, saldo o límite de solicitudes.", responseStatus: 503 };
  if (status >= 500) return { message: "OpenAI presenta un error temporal. Inténtalo de nuevo más tarde.", responseStatus: 503 };
  return { message: "OpenAI no pudo procesar la solicitud.", responseStatus: 502 };
}

export function getOpenAiClientErrorCode(error: OpenAiRequestError): OpenAiClientErrorCode {
  if (error.category === "timeout") return "AI_TIMEOUT";
  if (error.category === "missing_api_key" || error.openAiStatus === 401) return "AI_NOT_CONFIGURED";
  if (error.openAiStatus === 429) return "AI_USAGE_LIMIT";
  if (error.category === "network_error" || (error.openAiStatus !== undefined && error.openAiStatus >= 500)) {
    return "AI_UNAVAILABLE";
  }
  return "AI_INVALID_RESPONSE";
}

export function createOpenAiJsonSchema(schema: z.ZodType): Record<string, unknown> {
  const jsonSchema = z.toJSONSchema(schema, { target: "draft-7" });
  delete jsonSchema.$schema;
  return jsonSchema;
}

export function logOpenAiFailure(operation: string, error: OpenAiRequestError, details: Record<string, unknown> = {}) {
  console.error("OpenAI request failed", {
    operation,
    model: error.telemetry?.model,
    durationMs: error.telemetry?.durationMs,
    category: error.category,
    errorCategory: error.category,
    status: error.openAiStatus ?? error.telemetry?.status,
    requestId: error.requestId ?? error.telemetry?.requestId,
    responseStatus: error.telemetry?.responseStatus,
    incompleteReason: error.telemetry?.incompleteReason,
    inputTokens: error.telemetry?.inputTokens,
    outputTokens: error.telemetry?.outputTokens,
    reasoningTokens: error.telemetry?.reasoningTokens,
    totalTokens: error.telemetry?.totalTokens,
    ...details,
  });
}

export type StructuredOutputRequest = {
  operation: string;
  input: OpenAiInputMessage[];
  schemaName: string;
  jsonSchema: Record<string, unknown>;
  maxOutputTokens: number;
  timeoutMs: number;
  reasoningEffort?: "none" | "minimal" | "low" | "medium" | "high" | "xhigh";
  textVerbosity?: "low" | "medium" | "high";
  fetchImplementation?: typeof fetch;
};

type OpenAiResponseMetadata = {
  status?: unknown;
  incomplete_details?: { reason?: unknown } | null;
  model?: unknown;
  usage?: {
    input_tokens?: unknown;
    output_tokens?: unknown;
    output_tokens_details?: { reasoning_tokens?: unknown } | null;
    total_tokens?: unknown;
  } | null;
};

function optionalNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function buildTelemetry(
  model: string,
  startedAt: number,
  response?: Response,
  payload?: unknown,
): OpenAiTelemetry {
  const metadata = payload && typeof payload === "object" ? payload as OpenAiResponseMetadata : undefined;
  const responseStatus = typeof metadata?.status === "string" ? metadata.status : undefined;
  const incompleteReason = typeof metadata?.incomplete_details?.reason === "string"
    ? metadata.incomplete_details.reason.slice(0, 120)
    : undefined;
  const responseModel = typeof metadata?.model === "string" ? metadata.model : model;

  return {
    model: responseModel,
    durationMs: Date.now() - startedAt,
    status: response?.status,
    requestId: response?.headers.get("x-request-id") || undefined,
    responseStatus,
    incompleteReason,
    inputTokens: optionalNumber(metadata?.usage?.input_tokens),
    outputTokens: optionalNumber(metadata?.usage?.output_tokens),
    reasoningTokens: optionalNumber(metadata?.usage?.output_tokens_details?.reasoning_tokens),
    totalTokens: optionalNumber(metadata?.usage?.total_tokens),
  };
}

export function buildStructuredOpenAiRequestBody(options: StructuredOutputRequest, model: string): Record<string, unknown> {
  return {
    model,
    input: options.input,
    max_output_tokens: options.maxOutputTokens,
    ...(options.reasoningEffort ? { reasoning: { effort: options.reasoningEffort } } : {}),
    text: {
      ...(options.textVerbosity ? { verbosity: options.textVerbosity } : {}),
      format: { type: "json_schema", name: options.schemaName, strict: true, schema: options.jsonSchema },
    },
  };
}

function incompleteResponseMessage(reason: string | undefined): string {
  if (reason === "max_output_tokens") {
    return "OpenAI no completó la generación porque alcanzó el límite de salida. Inténtalo de nuevo.";
  }
  if (reason === "content_filter") {
    return "OpenAI no completó la generación porque el contenido fue restringido. Revisa los datos e inténtalo de nuevo.";
  }
  return "OpenAI no completó la generación. Inténtalo de nuevo.";
}

export async function requestStructuredOpenAiOutput(options: StructuredOutputRequest): Promise<{ output: unknown; requestId?: string; telemetry?: OpenAiTelemetry }> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new OpenAiRequestError("missing_api_key", "La generación con IA no está configurada en el servidor.", 500);
  }

  const model = process.env.OPENAI_MODEL?.trim() || "gpt-5.6";
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs);
  let response: Response;

  try {
    response = await (options.fetchImplementation ?? fetch)(OPENAI_RESPONSES_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      signal: controller.signal,
      body: JSON.stringify(buildStructuredOpenAiRequestBody(options, model)),
    });
  } catch (error) {
    if (controller.signal.aborted || (error instanceof Error && error.name === "AbortError")) {
      throw new OpenAiRequestError(
        "timeout",
        "OpenAI tardó demasiado en responder. Inténtalo de nuevo.",
        504,
        undefined,
        undefined,
        buildTelemetry(model, startedAt),
      );
    }
    throw new OpenAiRequestError(
      "network_error",
      "No fue posible comunicarse con OpenAI. Inténtalo de nuevo.",
      502,
      undefined,
      undefined,
      buildTelemetry(model, startedAt),
    );
  } finally {
    clearTimeout(timeout);
  }

  const requestId = response.headers.get("x-request-id") || undefined;
  if (!response.ok) {
    const mapped = mapOpenAiHttpError(response.status);
    throw new OpenAiRequestError(
      "http_error",
      mapped.message,
      mapped.responseStatus,
      response.status,
      requestId,
      buildTelemetry(model, startedAt, response),
    );
  }

  let responsePayload: unknown;
  try {
    responsePayload = await response.json();
  } catch {
    throw new OpenAiRequestError(
      "invalid_response_json",
      "OpenAI devolvió una respuesta sin contenido válido.",
      502,
      response.status,
      requestId,
      buildTelemetry(model, startedAt, response),
    );
  }

  const telemetry = buildTelemetry(model, startedAt, response, responsePayload);
  if (telemetry.responseStatus === "incomplete") {
    throw new OpenAiRequestError(
      "incomplete_response",
      incompleteResponseMessage(telemetry.incompleteReason),
      502,
      response.status,
      requestId,
      telemetry,
    );
  }

  const outputText = extractOpenAiOutputText(responsePayload);
  if (!outputText) {
    throw new OpenAiRequestError(
      "missing_output",
      "OpenAI devolvió una respuesta sin contenido válido.",
      502,
      response.status,
      requestId,
      telemetry,
    );
  }

  try {
    const output = parseOpenAiJson(outputText);
    console.info("OpenAI request completed", { operation: options.operation, errorCategory: null, ...telemetry });
    return { output, requestId, telemetry };
  } catch (error) {
    if (error instanceof OpenAiRequestError) {
      throw new OpenAiRequestError(
        error.category,
        error.publicMessage,
        error.responseStatus,
        response.status,
        requestId,
        telemetry,
      );
    }
    throw error;
  }
}
