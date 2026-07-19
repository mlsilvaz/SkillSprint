export type Screen = "home" | "form" | "dashboard";

export type LearningForm = {
  skill: string;
  level: "Principiante" | "Intermedio" | "Avanzado";
  goal: string;
  minutes: string;
  duration: "7 días" | "14 días" | "30 días";
};

export type FormErrors = Partial<Record<keyof LearningForm, string>>;

export type LearningModule = {
  day: number;
  title: string;
  objective: string;
  activities: string[];
  challenge: string;
  expectedResult: string;
};

export type LearningRoute = {
  title: string;
  description: string;
  goal: string;
  level: LearningForm["level"];
  durationDays: number;
  modules: LearningModule[];
};

export type RouteSource = "ai" | "fallback";

export type RouteRequest = {
  skill: string;
  level: LearningForm["level"];
  goal: string;
  minutesPerDay: number;
  durationDays: number;
};
