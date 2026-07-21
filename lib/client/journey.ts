import type { LearningRoute } from "@/lib/domain/learning";

export type JourneyOperation = "questions" | "route" | "evidence";

export function createSingleFlightGuard() {
  let activeOperation: JourneyOperation | null = null;
  return {
    start(operation: JourneyOperation): boolean {
      if (activeOperation) return false;
      activeOperation = operation;
      return true;
    },
    finish(operation: JourneyOperation): void {
      if (activeOperation === operation) activeOperation = null;
    },
    active(): JourneyOperation | null {
      return activeOperation;
    },
  };
}

export function calculateRouteProgress(route: Pick<LearningRoute, "sprints">) {
  const total = route.sprints.length;
  const completed = route.sprints.filter((sprint) => sprint.status === "completed").length;
  const percentage = total === 0 ? 0 : Math.min(100, Math.max(0, Math.round((completed / total) * 100)));
  return { completed, total, percentage };
}
