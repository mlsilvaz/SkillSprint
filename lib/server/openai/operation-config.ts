export const OPENAI_TIMEOUT_MS = {
  diagnosticQuestions: 30_000,
  adaptiveLearningRoute: 120_000,
  evidenceEvaluation: 45_000,
  legacyLearningRoute: 60_000,
} as const;

export const ADAPTIVE_LEARNING_ROUTE_OPENAI_CONFIG = {
  maxOutputTokens: 8_000,
  timeoutMs: OPENAI_TIMEOUT_MS.adaptiveLearningRoute,
  reasoningEffort: "low",
  textVerbosity: "low",
} as const;
