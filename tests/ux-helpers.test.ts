import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { getUserFacingApiError } from "../lib/client/api-errors";
import { calculateRouteProgress, createSingleFlightGuard } from "../lib/client/journey";
import { applyAdaptation } from "../lib/domain/learning";
import {
  kubernetesEvaluation,
  kubernetesLearningRoute,
  kubernetesSuccessfulEvaluation,
} from "../lib/domain/learning/fixtures/kubernetes";
import { maxDuration as diagnosticMaxDuration } from "../app/api/diagnostic-questions/route";
import { maxDuration as routeMaxDuration } from "../app/api/learning-routes/route";
import { maxDuration as evidenceMaxDuration } from "../app/api/evaluate-evidence/route";

describe("user-facing API errors", () => {
  test("maps stable server codes without exposing backend error content", () => {
    const payload = { code: "AI_TIMEOUT", error: "secret internal detail" };
    const message = getUserFacingApiError(504, payload);
    assert.equal(message, "The AI response took longer than expected. Your information has been preserved. Please try again.");
    assert.equal(message.includes("secret internal detail"), false);
  });

  test("differentiates configuration, usage, availability, validation, and input errors", () => {
    assert.equal(getUserFacingApiError(502, { code: "AI_NOT_CONFIGURED" }), "The AI service is not correctly configured.");
    assert.equal(getUserFacingApiError(503, { code: "AI_USAGE_LIMIT" }), "The AI service has temporarily reached its usage limit. Please try again shortly.");
    assert.equal(getUserFacingApiError(503, { code: "AI_UNAVAILABLE" }), "The AI service is temporarily unavailable. Your progress has been preserved.");
    assert.equal(getUserFacingApiError(502, { code: "AI_INVALID_RESPONSE" }), "The generated response could not be validated. Please try again.");
    assert.equal(getUserFacingApiError(400, { code: "INVALID_INPUT" }), "Please review the information and try again.");
  });
});

describe("single-flight request guard", () => {
  test("prevents concurrent and duplicate operations until the active request finishes", () => {
    const guard = createSingleFlightGuard();
    assert.equal(guard.start("questions"), true);
    assert.equal(guard.start("questions"), false);
    assert.equal(guard.start("route"), false);
    guard.finish("route");
    assert.equal(guard.active(), "questions");
    guard.finish("questions");
    assert.equal(guard.start("route"), true);
  });
});

describe("route progress", () => {
  const activeSprintId = kubernetesLearningRoute.sprints[0].id;

  test("recalculates progress after CONTINUE", () => {
    const result = applyAdaptation({ route: kubernetesLearningRoute, sprintId: activeSprintId, evaluation: kubernetesSuccessfulEvaluation });
    assert.deepEqual(calculateRouteProgress(result.route), { completed: 1, total: 3, percentage: 33 });
  });

  test("recalculates progress over the expanded route after ADD_REMEDIATION", () => {
    const result = applyAdaptation({ route: kubernetesLearningRoute, sprintId: activeSprintId, evaluation: kubernetesEvaluation });
    assert.deepEqual(calculateRouteProgress(result.route), { completed: 1, total: 4, percentage: 25 });
  });

  test("keeps progress unchanged after REPEAT_CHALLENGE", () => {
    const evaluation = { ...kubernetesEvaluation, score: 40, mastery: "not_mastered" as const, decision: "REPEAT_CHALLENGE" as const };
    const result = applyAdaptation({ route: kubernetesLearningRoute, sprintId: activeSprintId, evaluation });
    assert.deepEqual(calculateRouteProgress(result.route), { completed: 0, total: 3, percentage: 0 });
  });
});

describe("deployment duration configuration", () => {
  test("declares endpoint limits compatible with the application timeouts", () => {
    assert.equal(diagnosticMaxDuration, 45);
    assert.equal(routeMaxDuration, 120);
    assert.equal(evidenceMaxDuration, 60);
  });
});
