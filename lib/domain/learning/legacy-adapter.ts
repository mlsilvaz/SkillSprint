import type { LearningRoute as CurrentLearningRoute } from "@/lib/types";
import type { DeclaredLevel, LearningRoute } from "./entities";

const currentLevelByDeclaredLevel: Record<DeclaredLevel, CurrentLearningRoute["level"]> = {
  beginner: "Principiante",
  intermediate: "Intermedio",
  advanced: "Avanzado",
};

export function adaptLearningRouteToCurrentUi(route: LearningRoute, declaredLevel: DeclaredLevel, professionalGoal: string): CurrentLearningRoute {
  return {
    title: route.title,
    description: route.summary,
    goal: professionalGoal,
    level: currentLevelByDeclaredLevel[declaredLevel],
    durationDays: route.sprints.length,
    modules: route.sprints.map((sprint, index) => ({
      day: index + 1,
      title: sprint.title,
      objective: sprint.objective,
      activities: sprint.activities.map((activity) => activity.title),
      challenge: sprint.challenge.instructions.join(" "),
      expectedResult: sprint.challenge.expectedEvidence.join(" "),
    })),
  };
}
