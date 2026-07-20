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
      title: `Revisar: ${gap}`,
      description: `Repasa el concepto y contrasta la configuración con los criterios que no se demostraron en la evidencia.`,
      type: "reading",
      estimatedMinutes: 30,
      expectedOutcome: `Una lista breve de correcciones enfocada en ${gap}.`,
    },
    {
      id: `${sprintId}-practice`,
      title: `Práctica focalizada: ${gap}`,
      description: "Corrige el ejercicio anterior y vuelve a verificar el comportamiento con evidencia observable.",
      type: "lab",
      estimatedMinutes: 60,
      expectedOutcome: "Una implementación corregida acompañada de comandos, resultados y explicación.",
    },
  ];
  const challenge: PracticalChallenge = {
    id: `${sprintId}-challenge`,
    title: `Demuestra la corrección de ${gap}`,
    context: `La evaluación anterior detectó una brecha específica en ${gap}.`,
    instructions: [
      `Corrige el aspecto relacionado con ${gap} sin ampliar el alcance del challenge original.`,
      "Ejecuta una verificación observable y explica por qué demuestra el resultado.",
    ],
    expectedEvidence: ["Configuración o comandos corregidos", "Salida de verificación", "Explicación técnica breve"],
    rubric: [
      { id: `${sprintId}-correction`, name: "Corrección", description: `La solución corrige específicamente la brecha de ${gap}.`, weight: 60 },
      { id: `${sprintId}-verification`, name: "Verificación", description: "La evidencia demuestra el comportamiento esperado.", weight: 40 },
    ],
  };

  return {
    id: sprintId,
    order: sprint.order + 1,
    title: `Remediación — ${gap}`,
    objective: `Corregir y demostrar la competencia relacionada con ${gap}.`,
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
      reason: `El puntaje requiere un nuevo intento del challenge antes de avanzar. Brecha principal: ${gap}.`,
      targetCompetency: sprint.competency,
      gaps: evaluation.gaps,
      recommendedAction: "Corrige las brechas indicadas y vuelve a enviar evidencia del mismo challenge.",
    };
  }
  if (decision === "ADD_REMEDIATION") {
    return {
      decision,
      reason: `La evidencia demuestra progreso parcial, pero conviene corregir ${gap} antes del siguiente sprint.`,
      targetCompetency: sprint.competency,
      gaps: evaluation.gaps,
      recommendedAction: "Completa el sprint remedial focalizado y vuelve a demostrar la competencia.",
    };
  }
  return {
    decision,
    reason: "La evidencia alcanza el umbral de dominio formativo y permite continuar con la ruta.",
    targetCompetency: sprint.competency,
    gaps: evaluation.gaps,
    recommendedAction: "Continúa con el siguiente sprint y aplica allí la retroalimentación recibida.",
  };
}

export function applyAdaptation({ route, sprintId, evaluation }: ApplyAdaptationInput): ApplyAdaptationOutput {
  const parsedRoute = learningRouteSchema.parse(route);
  const currentIndex = parsedRoute.sprints.findIndex((sprint) => sprint.id === sprintId);
  if (currentIndex < 0) throw new Error("No se encontró el sprint evaluado.");

  const currentSprint = parsedRoute.sprints[currentIndex];
  if (currentSprint.status !== "active") throw new Error("Solo se puede adaptar el sprint activo.");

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
