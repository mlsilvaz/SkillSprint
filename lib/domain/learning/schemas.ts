import { z } from "zod";
import {
  ACTIVITY_TYPES,
  ADAPTATION_DECISIONS,
  DECLARED_LEVELS,
  DIAGNOSTIC_QUESTION_TYPES,
  ESTIMATED_LEVELS,
  LEARNING_PREFERENCES,
  MASTERY_LEVELS,
  SPRINT_STATUSES,
} from "./entities";

const identifierSchema = z.string().trim().min(1, "El identificador es obligatorio.").max(120);
const requiredTextSchema = z.string().trim().min(1, "El texto no puede estar vacío.");
const textListSchema = z.array(requiredTextSchema);

export const declaredLevelSchema = z.enum(DECLARED_LEVELS);
export const learningPreferenceSchema = z.enum(LEARNING_PREFERENCES);
export const estimatedLevelSchema = z.enum(ESTIMATED_LEVELS);
export const diagnosticQuestionTypeSchema = z.enum(DIAGNOSTIC_QUESTION_TYPES);
export const activityTypeSchema = z.enum(ACTIVITY_TYPES);
export const sprintStatusSchema = z.enum(SPRINT_STATUSES);
export const masteryLevelSchema = z.enum(MASTERY_LEVELS);
export const adaptationDecisionSchema = z.enum(ADAPTATION_DECISIONS);

export const learningGoalSchema = z.object({
  skill: z.string().trim().min(3).max(120),
  professionalGoal: z.string().trim().min(10).max(500),
  declaredLevel: declaredLevelSchema,
  weeklyHours: z.number().int().min(1).max(40),
  durationWeeks: z.number().int().min(1).max(24),
  learningPreference: learningPreferenceSchema,
}).strict();

export const diagnosticQuestionSchema = z.object({
  id: identifierSchema,
  type: diagnosticQuestionTypeSchema,
  question: requiredTextSchema.max(1000),
  expectedCompetency: requiredTextSchema.max(200),
}).strict();

export const diagnosticAnswerSchema = z.object({
  questionId: identifierSchema,
  answer: requiredTextSchema.max(2000),
}).strict();

export const diagnosticResultSchema = z.object({
  estimatedLevel: estimatedLevelSchema,
  strengths: textListSchema.min(1),
  gaps: textListSchema.min(1),
  priorityCompetencies: textListSchema.min(1),
  summary: requiredTextSchema,
}).strict();

export const learningProfileSchema = z.object({
  goal: learningGoalSchema,
  diagnostic: diagnosticResultSchema,
}).strict();

export const learningActivitySchema = z.object({
  id: identifierSchema,
  title: requiredTextSchema,
  description: requiredTextSchema,
  type: activityTypeSchema,
  estimatedMinutes: z.number().int().positive(),
  expectedOutcome: requiredTextSchema,
}).strict();

export const evaluationCriterionSchema = z.object({
  id: identifierSchema,
  name: requiredTextSchema,
  description: requiredTextSchema,
  weight: z.number().min(1).max(100),
}).strict();

export const rubricSchema = z.array(evaluationCriterionSchema).min(1).superRefine((criteria, context) => {
  const totalWeight = criteria.reduce((total, criterion) => total + criterion.weight, 0);
  if (Math.abs(totalWeight - 100) > 0.001) {
    context.addIssue({ code: "custom", message: "Los pesos de la rúbrica deben sumar 100." });
  }
});

export const practicalChallengeSchema = z.object({
  id: identifierSchema,
  title: requiredTextSchema,
  context: requiredTextSchema,
  instructions: textListSchema.min(1),
  expectedEvidence: textListSchema.min(1),
  rubric: rubricSchema,
}).strict();

export const sprintSchema = z.object({
  id: identifierSchema,
  order: z.number().int().positive(),
  title: requiredTextSchema,
  objective: requiredTextSchema,
  competency: requiredTextSchema,
  estimatedHours: z.number().positive(),
  activities: z.array(learningActivitySchema).min(2).max(5),
  challenge: practicalChallengeSchema,
  status: sprintStatusSchema,
}).strict();

export const learningRouteSchema = z.object({
  id: identifierSchema,
  title: requiredTextSchema,
  summary: requiredTextSchema,
  skill: requiredTextSchema,
  finalOutcome: requiredTextSchema,
  estimatedWeeks: z.number().int().positive(),
  competencies: textListSchema.min(1),
  sprints: z.array(sprintSchema).min(1).max(12),
  createdAt: z.string().datetime({ offset: true }),
}).strict().superRefine((route, context) => {
  if (route.sprints.filter((sprint) => sprint.status === "active").length > 1) {
    context.addIssue({ code: "custom", path: ["sprints"], message: "Solo un sprint puede estar activo." });
  }

  const ids = route.sprints.map((sprint) => sprint.id);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({ code: "custom", path: ["sprints"], message: "Los identificadores de sprint deben ser únicos." });
  }

  const sortedOrders = route.sprints.map((sprint) => sprint.order).sort((left, right) => left - right);
  if (sortedOrders.some((order, index) => order !== index + 1)) {
    context.addIssue({ code: "custom", path: ["sprints"], message: "El orden de los sprints debe ser consecutivo y comenzar en 1." });
  }
});

export const criterionEvaluationSchema = z.object({
  criterionId: identifierSchema,
  score: z.number().min(0).max(100),
  feedback: requiredTextSchema,
}).strict();

export const evaluationSchema = z.object({
  score: z.number().min(0).max(100),
  mastery: masteryLevelSchema,
  criteria: z.array(criterionEvaluationSchema).min(1),
  strengths: textListSchema,
  gaps: textListSchema,
  feedback: requiredTextSchema,
  decision: adaptationDecisionSchema,
}).strict();

export const adaptationResultSchema = z.object({
  decision: adaptationDecisionSchema,
  reason: requiredTextSchema,
  targetCompetency: requiredTextSchema,
  gaps: textListSchema,
  originalNextSprint: sprintSchema.optional(),
  adaptedNextSprint: sprintSchema.optional(),
  recommendedAction: requiredTextSchema,
  routeCompleted: z.boolean().optional(),
}).strict();

export const diagnosticQuestionsSchema = z.array(diagnosticQuestionSchema).min(3).max(5).superRefine((questions, context) => {
  const ids = questions.map((question) => question.id);
  if (new Set(ids).size !== ids.length) {
    context.addIssue({ code: "custom", message: "Los identificadores de las preguntas deben ser únicos." });
  }

  for (const requiredType of ["conceptual", "scenario", "self_assessment"] as const) {
    if (!questions.some((question) => question.type === requiredType)) {
      context.addIssue({ code: "custom", message: `Debe existir una pregunta de tipo ${requiredType}.` });
    }
  }
});

export const diagnosticAnswersSchema = z.array(diagnosticAnswerSchema).min(3).max(5).superRefine((answers, context) => {
  const questionIds = answers.map((answer) => answer.questionId);
  if (new Set(questionIds).size !== questionIds.length) {
    context.addIssue({ code: "custom", message: "Cada pregunta debe tener una sola respuesta." });
  }
});

const generatedDiagnosticResultSchema = diagnosticResultSchema.extend({
  strengths: textListSchema.min(1).max(4),
  gaps: textListSchema.min(1).max(4),
  priorityCompetencies: textListSchema.min(1).max(5),
});

const generatedLearningProfileSchema = learningProfileSchema.extend({
  diagnostic: generatedDiagnosticResultSchema,
});

const generatedPracticalChallengeSchema = practicalChallengeSchema.extend({
  instructions: textListSchema.min(1).max(5),
  expectedEvidence: textListSchema.min(1).max(4),
  rubric: rubricSchema.min(2).max(4),
});

const generatedSprintSchema = sprintSchema.extend({
  activities: z.array(learningActivitySchema).min(2).max(3),
  challenge: generatedPracticalChallengeSchema,
});

export const generatedLearningRouteSchema = learningRouteSchema.safeExtend({
  sprints: z.array(generatedSprintSchema).min(3).max(4),
}).superRefine((route, context) => {

  route.sprints.forEach((sprint, index) => {
    const expectedStatus = index === 0 ? "active" : "locked";
    if (sprint.status !== expectedStatus) {
      context.addIssue({ code: "custom", path: ["sprints", index, "status"], message: `El estado esperado es ${expectedStatus}.` });
    }
  });
});

export const generateDiagnosticRequestSchema = z.object({
  goal: learningGoalSchema,
}).strict();

export const generateDiagnosticResponseSchema = z.object({
  questions: diagnosticQuestionsSchema,
}).strict();

export const generateLearningRouteRequestSchema = z.object({
  goal: learningGoalSchema,
  answers: diagnosticAnswersSchema,
}).strict();

export const generateLearningRouteResponseSchema = z.object({
  profile: generatedLearningProfileSchema,
  route: generatedLearningRouteSchema,
}).strict();

export const evidenceSchema = z.string()
  .min(20, "La evidencia debe tener al menos 20 caracteres.")
  .max(15_000, "La evidencia no puede superar 15.000 caracteres.")
  .refine((value) => value.trim().length >= 20, "La evidencia debe contener al menos 20 caracteres útiles.");

export const evaluateEvidenceRequestSchema = z.object({
  routeId: identifierSchema,
  sprintId: identifierSchema,
  skill: z.string().trim().min(3).max(120),
  professionalGoal: z.string().trim().min(10).max(500),
  sprint: sprintSchema,
  evidence: evidenceSchema,
}).strict().superRefine((request, context) => {
  if (request.sprintId !== request.sprint.id) {
    context.addIssue({ code: "custom", path: ["sprintId"], message: "El sprint no coincide con sprintId." });
  }
  if (request.sprint.status !== "active") {
    context.addIssue({ code: "custom", path: ["sprint", "status"], message: "Solo se puede evaluar el sprint activo." });
  }
});

export const evaluateEvidenceResponseSchema = z.object({
  evaluation: evaluationSchema,
  adaptation: adaptationResultSchema,
}).strict();
