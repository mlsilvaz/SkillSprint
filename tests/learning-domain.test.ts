import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  kubernetesAdaptationResult,
  kubernetesDemoFixture,
  kubernetesDiagnosticAnswers,
  kubernetesDiagnosticQuestions,
  kubernetesDiagnosticResult,
  kubernetesEvaluation,
  kubernetesFirstChallenge,
  kubernetesLearningGoal,
  kubernetesLearningProfile,
  kubernetesLearningRoute,
} from "../lib/domain/learning/fixtures/kubernetes";
import {
  adaptationDecisionSchema,
  adaptationResultSchema,
  diagnosticAnswerSchema,
  diagnosticQuestionSchema,
  diagnosticResultSchema,
  evaluationSchema,
  generatedLearningRouteSchema,
  learningGoalSchema,
  learningProfileSchema,
  learningRouteSchema,
  practicalChallengeSchema,
} from "../lib/domain/learning/schemas";
import { adaptLearningRouteToCurrentUi } from "../lib/domain/learning/legacy-adapter";

describe("adaptive learning domain schemas", () => {
  test("accepts a valid LearningGoal", () => {
    assert.equal(learningGoalSchema.safeParse(kubernetesLearningGoal).success, true);
  });

  test("rejects LearningGoal weekly hours outside the allowed range", () => {
    assert.equal(learningGoalSchema.safeParse({ ...kubernetesLearningGoal, weeklyHours: 41 }).success, false);
  });

  test("rejects LearningGoal duration outside the allowed range", () => {
    assert.equal(learningGoalSchema.safeParse({ ...kubernetesLearningGoal, durationWeeks: 25 }).success, false);
  });

  test("rejects a route without sprints", () => {
    assert.equal(learningRouteSchema.safeParse({ ...kubernetesLearningRoute, sprints: [] }).success, false);
  });

  test("rejects a newly generated route with more than four sprints", () => {
    const sprints = Array.from({ length: 5 }, (_, index) => ({
      ...structuredClone(kubernetesLearningRoute.sprints[0]),
      id: `sprint-${index + 1}`,
      order: index + 1,
      status: index === 0 ? "active" as const : "locked" as const,
    }));
    assert.equal(generatedLearningRouteSchema.safeParse({ ...kubernetesLearningRoute, sprints }).success, false);
  });

  test("rejects a route with two active sprints", () => {
    const route = structuredClone(kubernetesLearningRoute);
    route.sprints[1].status = "active";
    assert.equal(learningRouteSchema.safeParse(route).success, false);
  });

  test("rejects a rubric whose weights do not total 100", () => {
    const challenge = structuredClone(kubernetesFirstChallenge);
    challenge.rubric[0].weight = 30;
    assert.equal(practicalChallengeSchema.safeParse(challenge).success, false);
  });

  test("rejects an Evaluation score above 100", () => {
    assert.equal(evaluationSchema.safeParse({ ...kubernetesEvaluation, score: 101 }).success, false);
  });

  test("rejects an unsupported AdaptationDecision", () => {
    assert.equal(adaptationDecisionSchema.safeParse("SKIP_REMEDIATION").success, false);
  });

  test("accepts the complete Kubernetes fixture", () => {
    assert.equal(learningGoalSchema.safeParse(kubernetesDemoFixture.goal).success, true);
    assert.equal(kubernetesDiagnosticQuestions.every((question) => diagnosticQuestionSchema.safeParse(question).success), true);
    assert.equal(kubernetesDiagnosticAnswers.every((answer) => diagnosticAnswerSchema.safeParse(answer).success), true);
    assert.equal(diagnosticResultSchema.safeParse(kubernetesDiagnosticResult).success, true);
    assert.equal(learningProfileSchema.safeParse(kubernetesLearningProfile).success, true);
    assert.equal(learningRouteSchema.safeParse(kubernetesLearningRoute).success, true);
    assert.equal(practicalChallengeSchema.safeParse(kubernetesFirstChallenge).success, true);
    assert.equal(evaluationSchema.safeParse(kubernetesEvaluation).success, true);
    assert.equal(adaptationResultSchema.safeParse(kubernetesAdaptationResult).success, true);
  });

  test("adapts a sprint route to the current dashboard contract", () => {
    const currentRoute = adaptLearningRouteToCurrentUi(kubernetesLearningRoute, kubernetesLearningGoal.declaredLevel, kubernetesLearningGoal.professionalGoal);
    assert.equal(currentRoute.level, "Principiante");
    assert.equal(currentRoute.modules.length, 3);
    assert.equal(currentRoute.modules[0].day, 1);
    assert.equal(currentRoute.modules[0].activities.length > 0, true);
  });
});
