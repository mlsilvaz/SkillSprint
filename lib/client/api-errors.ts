export type ApiErrorCode =
  | "INVALID_INPUT"
  | "AI_TIMEOUT"
  | "AI_NOT_CONFIGURED"
  | "AI_USAGE_LIMIT"
  | "AI_UNAVAILABLE"
  | "AI_INVALID_RESPONSE";

type ApiErrorPayload = { code?: unknown } | null;

const messages: Record<ApiErrorCode, string> = {
  INVALID_INPUT: "Please review the information and try again.",
  AI_TIMEOUT: "The AI response took longer than expected. Your information has been preserved. Please try again.",
  AI_NOT_CONFIGURED: "The AI service is not correctly configured.",
  AI_USAGE_LIMIT: "The AI service has temporarily reached its usage limit. Please try again shortly.",
  AI_UNAVAILABLE: "The AI service is temporarily unavailable. Your progress has been preserved.",
  AI_INVALID_RESPONSE: "The generated response could not be validated. Please try again.",
};

export function getUserFacingApiError(status: number, payload: unknown): string {
  const code = payload && typeof payload === "object" && "code" in payload
    ? (payload as ApiErrorPayload)?.code
    : undefined;
  if (typeof code === "string" && code in messages) return messages[code as ApiErrorCode];
  if (status === 400) return messages.INVALID_INPUT;
  if (status === 429) return messages.AI_USAGE_LIMIT;
  if (status === 504) return messages.AI_TIMEOUT;
  if (status >= 500) return messages.AI_UNAVAILABLE;
  return messages.AI_INVALID_RESPONSE;
}

export function invalidResponseMessage(): string {
  return messages.AI_INVALID_RESPONSE;
}
