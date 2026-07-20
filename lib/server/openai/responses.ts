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
  | "missing_output"
  | "invalid_generated_json"
  | "schema_validation_failed";

export class OpenAiRequestError extends Error {
  constructor(
    public readonly category: OpenAiFailureCategory,
    public readonly publicMessage: string,
    public readonly responseStatus: number,
    public readonly openAiStatus?: number,
    public readonly requestId?: string,
  ) {
    super(category);
    this.name = "OpenAiRequestError";
  }
}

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

export function createOpenAiJsonSchema(schema: z.ZodType): Record<string, unknown> {
  const jsonSchema = z.toJSONSchema(schema, { target: "draft-7" });
  delete jsonSchema.$schema;
  return jsonSchema;
}

export function logOpenAiFailure(operation: string, error: OpenAiRequestError, details: Record<string, unknown> = {}) {
  console.error("OpenAI request failed", {
    operation,
    category: error.category,
    status: error.openAiStatus,
    requestId: error.requestId,
    ...details,
  });
}

type StructuredOutputRequest = {
  operation: string;
  input: OpenAiInputMessage[];
  schemaName: string;
  jsonSchema: Record<string, unknown>;
  maxOutputTokens: number;
  timeoutMs: number;
  fetchImplementation?: typeof fetch;
};

export async function requestStructuredOpenAiOutput(options: StructuredOutputRequest): Promise<{ output: unknown; requestId?: string }> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new OpenAiRequestError("missing_api_key", "La generación con IA no está configurada en el servidor.", 500);
  }

  const model = process.env.OPENAI_MODEL?.trim() || "gpt-5.6";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs);
  let response: Response;

  try {
    response = await (options.fetchImplementation ?? fetch)(OPENAI_RESPONSES_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        input: options.input,
        max_output_tokens: options.maxOutputTokens,
        text: { format: { type: "json_schema", name: options.schemaName, strict: true, schema: options.jsonSchema } },
      }),
    });
  } catch (error) {
    if (controller.signal.aborted || (error instanceof Error && error.name === "AbortError")) {
      throw new OpenAiRequestError("timeout", "OpenAI tardó demasiado en responder. Inténtalo de nuevo.", 504);
    }
    throw new OpenAiRequestError("network_error", "No fue posible comunicarse con OpenAI. Inténtalo de nuevo.", 502);
  } finally {
    clearTimeout(timeout);
  }

  const requestId = response.headers.get("x-request-id") || undefined;
  if (!response.ok) {
    const mapped = mapOpenAiHttpError(response.status);
    throw new OpenAiRequestError("http_error", mapped.message, mapped.responseStatus, response.status, requestId);
  }

  let responsePayload: unknown;
  try {
    responsePayload = await response.json();
  } catch {
    throw new OpenAiRequestError("invalid_response_json", "OpenAI devolvió una respuesta sin contenido válido.", 502, response.status, requestId);
  }

  const outputText = extractOpenAiOutputText(responsePayload);
  if (!outputText) {
    throw new OpenAiRequestError("missing_output", "OpenAI devolvió una respuesta sin contenido válido.", 502, response.status, requestId);
  }

  try {
    return { output: parseOpenAiJson(outputText), requestId };
  } catch (error) {
    if (error instanceof OpenAiRequestError) {
      throw new OpenAiRequestError(error.category, error.publicMessage, error.responseStatus, response.status, requestId);
    }
    throw error;
  }
}
