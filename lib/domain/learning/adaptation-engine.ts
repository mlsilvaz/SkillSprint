import type {
  AdaptationResult,
  Evaluation,
  LearningActivity,
  LearningRoute,
  PracticalChallenge,
  Sprint,
} from "./entities";
import { deriveAdaptationDecision } from "./evaluation";
import { learningRouteSchema } from "./schemas";

export type ApplyAdaptationInput = {
  route: LearningRoute;
  sprintId: string;
  evaluation: Evaluation;
};

export type ApplyAdaptationOutput = {
  route: LearningRoute;
  adaptation: AdaptationResult;
};

function primaryGap(evaluation: Evaluation, sprint: Sprint): string {
  return evaluation.gaps[0] ?? sprint.competency;
}

function uniqueId(base: string, existingIds: Set<string>): string {
  let candidate = base;
  let suffix = 2;
  while (existingIds.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

function createRemediationSprint(route: LearningRoute, sprint: Sprint, evaluation: Evaluation): Sprint {
  const gap = primaryGap(evaluation, sprint);
  const sprintId = uniqueId(`${sprint.id}-remediation`, new Set(route.sprints.map((item) => item.id)));
  const activities: LearningActivity[] = [
    {
      id: `${sprintId}-review`,
      title: `Review: ${gap}`,
      description: "Review the concept and compare the configuration against the criteria that were not demonstrated in the evidence.",
      type: "reading",
      estimatedMinutes: 30,
      expectedOutcome: `A short list of corrections focused on ${gap}.`,
    },
    {
      id: `${sprintId}-practice`,
      title: `Focused practice: ${gap}`,
      description: "Correct the previous exercise and verify the behavior again with observable evidence.",
      type: "lab",
      estimatedMinutes: 60,
      expectedOutcome: "A corrected implementation accompanied by commands, results, and an explanation.",
    },
  ];
  const challenge: PracticalChallenge = {
    id: `${sprintId}-challenge`,
    title: `Demonstrate the correction for ${gap}`,
    context: `The previous evaluation identified a specific gap in ${gap}.`,
    instructions: [
      `Correct the aspect related to ${gap} without expanding the scope of the original challenge.`,
      "Run an observable verification and explain why it demonstrates the result.",
    ],
    expectedEvidence: ["Corrected configuration or commands", "Verification output", "Brief technical explanation"],
    rubric: [
      { id: `${sprintId}-correction`, name: "Correction", description: `The solution specifically corrects the gap in ${gap}.`, weight: 60 },
      { id: `${sprintId}-verification`, name: "Verification", description: "The evidence demonstrates the expected behavior.", weight: 40 },
    ],
  };

  return {
    id: sprintId,
    order: sprint.order + 1,
    title: `Remediation — ${gap}`,
    objective: `Correct and demonstrate the competency related to ${gap}.`,
    competency: sprint.competency,
    estimatedHours: 1.5,
    activities,
    challenge,
    status: "active",
  };
}

export function createAdaptationRecommendation(evaluation: Evaluation, sprint: Sprint): AdaptationResult {
  const decision = deriveAdaptationDecision(evaluation, sprint.challenge);
  const gap = primaryGap(evaluation, sprint);
  if (decision === "REPEAT_CHALLENGE") {
    return {
      decision,
      reason: `The score requires another challenge attempt before moving forward. Main gap: ${gap}.`,
      targetCompetency: sprint.competency,
      gaps: evaluation.gaps,
      recommendedAction: "Correct the identified gaps and submit evidence for the same challenge again.",
    };
  }
  if (decision === "ADD_REMEDIATION") {
    return {
      decision,
      reason: `The evidence shows partial progress, but ${gap} should be addressed before the next sprint.`,
      targetCompetency: sprint.competency,
      gaps: evaluation.gaps,
      recommendedAction: "Complete the focused remediation sprint and demonstrate the competency again.",
    };
  }
  return {
    decision,
    reason: "The evidence reaches the formative mastery threshold and supports continuing the route.",
    targetCompetency: sprint.competency,
    gaps: evaluation.gaps,
    recommendedAction: "Continue with the next sprint and apply the feedback there.",
  };
}

export function applyAdaptation({ route, sprintId, evaluation }: ApplyAdaptationInput): ApplyAdaptationOutput {
  const parsedRoute = learningRouteSchema.parse(route);
  const currentIndex = parsedRoute.sprints.findIndex((sprint) => sprint.id === sprintId);
  if (currentIndex < 0) throw new Error("The evaluated sprint was not found.");

  const currentSprint = parsedRoute.sprints[currentIndex];
  if (currentSprint.status !== "active") throw new Error("Only the active sprint can be adapted.");

  const recommendation = createAdaptationRecommendation(evaluation, currentSprint);
  const originalNextSprint = parsedRoute.sprints[currentIndex + 1];
  let updatedSprints: Sprint[];
  let adaptedNextSprint: Sprint | undefined;
  let routeCompleted = false;

  if (recommendation.decision === "REPEAT_CHALLENGE") {
    updatedSprints = parsedRoute.sprints.map((sprint) => ({ ...sprint }));
    adaptedNextSprint = { ...currentSprint };
  } else if (recommendation.decision === "ADD_REMEDIATION") {
    const remediation = createRemediationSprint(parsedRoute, currentSprint, evaluation);
    updatedSprints = parsedRoute.sprints.flatMap((sprint, index) => {
      const updated = index === currentIndex
        ? { ...sprint, status: "completed" as const }
        : index > currentIndex
          ? { ...sprint, order: sprint.order + 1, status: "locked" as const }
          : { ...sprint };
      return index === currentIndex ? [updated, remediation] : [updated];
    });
    adaptedNextSprint = remediation;
  } else {
    updatedSprints = parsedRoute.sprints.map((sprint, index) => {
      if (index === currentIndex) return { ...sprint, status: "completed" as const };
      if (index === currentIndex + 1) return { ...sprint, status: "active" as const };
      return { ...sprint };
    });
    adaptedNextSprint = updatedSprints[currentIndex + 1];
    routeCompleted = !adaptedNextSprint;
  }

  const updatedRoute = learningRouteSchema.parse({ ...parsedRoute, sprints: updatedSprints });
  const adaptation = {
    ...recommendation,
    originalNextSprint: originalNextSprint ? { ...originalNextSprint } : undefined,
    adaptedNextSprint,
    routeCompleted: routeCompleted || undefined,
  };

  return { route: updatedRoute, adaptation };
}
