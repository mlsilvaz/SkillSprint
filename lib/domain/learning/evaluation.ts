import type { AdaptationDecision, Evaluation, MasteryLevel, PracticalChallenge } from "./entities";
import { evaluationSchema } from "./schemas";

export type EvaluationNormalizationResult =
  | { success: true; evaluation: Evaluation; declaredScore: number; scoreDifference: number }
  | { success: false; reason: "invalid_schema" | "unknown_criterion" | "duplicate_criterion" | "missing_criterion" };

export function deriveMastery(score: number): MasteryLevel {
  if (score < 50) return "not_mastered";
  if (score < 80) return "partial";
  return "mastered";
}

export function calculateWeightedScore(evaluation: Evaluation, challenge: PracticalChallenge): number {
  const scores = new Map(evaluation.criteria.map((criterion) => [criterion.criterionId, criterion.score]));
  const weightedTotal = challenge.rubric.reduce(
    (total, criterion) => total + (scores.get(criterion.id) ?? 0) * criterion.weight,
    0,
  );
  return Math.round(weightedTotal / 100);
}

export function deriveAdaptationDecision(evaluation: Evaluation, challenge: PracticalChallenge): AdaptationDecision {
  if (challenge.rubric.length === 0 || challenge.expectedEvidence.length === 0 || evaluation.score < 50) {
    return "REPEAT_CHALLENGE";
  }
  if (evaluation.score < 80) return "ADD_REMEDIATION";
  return "CONTINUE";
}

export function validateAndNormalizeEvaluation(
  value: unknown,
  challenge: PracticalChallenge,
): EvaluationNormalizationResult {
  const parsed = evaluationSchema.safeParse(value);
  if (!parsed.success) return { success: false, reason: "invalid_schema" };

  const rubricIds = new Set(challenge.rubric.map((criterion) => criterion.id));
  const criterionIds = parsed.data.criteria.map((criterion) => criterion.criterionId);
  if (criterionIds.some((criterionId) => !rubricIds.has(criterionId))) {
    return { success: false, reason: "unknown_criterion" };
  }
  if (new Set(criterionIds).size !== criterionIds.length) {
    return { success: false, reason: "duplicate_criterion" };
  }
  if (challenge.rubric.some((criterion) => !criterionIds.includes(criterion.id))) {
    return { success: false, reason: "missing_criterion" };
  }

  const byId = new Map(parsed.data.criteria.map((criterion) => [criterion.criterionId, criterion]));
  const criteria = challenge.rubric.map((criterion) => byId.get(criterion.id)!);
  const declaredScore = parsed.data.score;
  const provisional: Evaluation = { ...parsed.data, criteria };
  const score = calculateWeightedScore(provisional, challenge);
  const normalized: Evaluation = {
    ...provisional,
    score,
    mastery: deriveMastery(score),
    decision: "REPEAT_CHALLENGE",
  };
  normalized.decision = deriveAdaptationDecision(normalized, challenge);

  return {
    success: true,
    evaluation: normalized,
    declaredScore,
    scoreDifference: Math.abs(declaredScore - score),
  };
}
