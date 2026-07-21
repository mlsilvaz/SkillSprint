import type { LearningForm, LearningRoute, RouteRequest } from "./types";

export const initialForm: LearningForm = {
  skill: "",
  level: "Principiante",
  goal: "",
  minutes: "",
  duration: "7 días",
};

const moduleTemplates = [
  { title: "Foundations that matter", objective: "Understand the core concepts and prepare your practice environment.", activities: ["Explore the key concepts", "Complete three short exercises"], challenge: "Explain in your own words what problem you can solve with this skill.", expectedResult: "A short note with the essential concepts and your first exercises." },
  { title: "Your first practice", objective: "Turn theory into a small, observable solution.", activities: ["Follow a guided example", "Modify it with your own data"], challenge: "Build a first version you can demonstrate.", expectedResult: "A small exercise that works with your own use case." },
  { title: "Problem solving", objective: "Learn to break a real challenge into manageable steps.", activities: ["Choose a concrete problem", "Write a step-by-step solution"], challenge: "Solve a simple case without copying a complete solution.", expectedResult: "An explained solution and a list of topics to review." },
  { title: "Applied challenge", objective: "Build concrete evidence of what you can already do.", activities: ["Create a mini project", "Explain how it works"], challenge: "Share the result and note one improvement for the next session.", expectedResult: "A practical result related to your goal." },
];

export function createMockRoute(input: RouteRequest): LearningRoute {
  return {
    title: `Practical ${input.skill} route`,
    description: `A simulated ${input.durationDays}-day route with ${input.minutesPerDay} minutes of daily practice.`,
    goal: input.goal,
    level: input.level,
    durationDays: input.durationDays,
    modules: Array.from({ length: input.durationDays }, (_, index) => ({ day: index + 1, ...moduleTemplates[index % moduleTemplates.length] })),
  };
}
