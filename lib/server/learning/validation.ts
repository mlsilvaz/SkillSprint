import type { GenerateLearningRouteRequest, GenerateLearningRouteResponse, LearningGoal } from "@/lib/domain/learning";
import { generateDiagnosticResponseSchema, generateLearningRouteResponseSchema } from "@/lib/domain/learning";
import type { GenerateDiagnosticResponse } from "@/lib/domain/learning";

type ValidationResult<T> = { success: true; data: T } | { success: false };

function learningGoalsMatch(left: LearningGoal, right: LearningGoal): boolean {
  return left.skill === right.skill
    && left.professionalGoal === right.professionalGoal
    && left.declaredLevel === right.declaredLevel
    && left.weeklyHours === right.weeklyHours
    && left.durationWeeks === right.durationWeeks
    && left.learningPreference === right.learningPreference;
}

export function validateDiagnosticQuestionsOutput(value: unknown): ValidationResult<GenerateDiagnosticResponse> {
  const parsed = generateDiagnosticResponseSchema.safeParse(value);
  return parsed.success ? { success: true, data: parsed.data } : { success: false };
}

export function validateLearningRouteOutput(value: unknown, request: GenerateLearningRouteRequest, createdAt: string): ValidationResult<GenerateLearningRouteResponse> {
  const parsed = generateLearningRouteResponseSchema.safeParse(value);
  if (!parsed.success) return { success: false };

  const { profile, route } = parsed.data;
  const totalEstimatedHours = route.sprints.reduce((total, sprint) => total + sprint.estimatedHours, 0);
  const availableHours = request.goal.weeklyHours * request.goal.durationWeeks;
  const practicalActivityTypes = new Set(["practice", "lab", "code", "case_study", "mini_project"]);

  if (!learningGoalsMatch(profile.goal, request.goal)) return { success: false };
  if (route.skill !== request.goal.skill || route.estimatedWeeks !== request.goal.durationWeeks || route.createdAt !== createdAt) return { success: false };
  if (totalEstimatedHours > availableHours) return { success: false };
  if (route.sprints.some((sprint) => !sprint.activities.some((activity) => practicalActivityTypes.has(activity.type)))) return { success: false };

  return { success: true, data: parsed.data };
}
