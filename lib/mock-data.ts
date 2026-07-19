import type { LearningForm, LearningRoute, RouteRequest } from "./types";

export const initialForm: LearningForm = {
  skill: "",
  level: "Principiante",
  goal: "",
  minutes: "",
  duration: "7 días",
};

const moduleTemplates = [
  { title: "Fundamentos que importan", objective: "Entiende los conceptos básicos y prepara tu entorno de práctica.", activities: ["Explora los conceptos clave", "Completa tres ejercicios cortos"], challenge: "Explica con tus palabras qué problema puedes resolver con esta skill.", expectedResult: "Una nota breve con los conceptos esenciales y tus primeros ejercicios." },
  { title: "Tu primera práctica", objective: "Convierte la teoría en una solución pequeña y observable.", activities: ["Sigue un ejemplo guiado", "Modifícalo con tus propios datos"], challenge: "Construye una primera versión que puedas mostrar.", expectedResult: "Una práctica pequeña que funcione con un caso propio." },
  { title: "Resolver problemas", objective: "Aprende a dividir un reto real en pasos manejables.", activities: ["Elige un problema concreto", "Escribe una solución paso a paso"], challenge: "Resuelve un caso sencillo sin copiar una solución completa.", expectedResult: "Una solución explicada y una lista de dudas para repasar." },
  { title: "Reto aplicado", objective: "Construye una evidencia concreta de lo que ya puedes hacer.", activities: ["Crea un mini proyecto", "Explica cómo funciona"], challenge: "Comparte el resultado y anota una mejora para la siguiente sesión.", expectedResult: "Un resultado práctico relacionado con tu objetivo." },
];

export function createMockRoute(input: RouteRequest): LearningRoute {
  return {
    title: `Ruta práctica de ${input.skill}`,
    description: `Ruta simulada de ${input.durationDays} días para avanzar con ${input.minutesPerDay} minutos diarios.`,
    goal: input.goal,
    level: input.level,
    durationDays: input.durationDays,
    modules: Array.from({ length: input.durationDays }, (_, index) => ({ day: index + 1, ...moduleTemplates[index % moduleTemplates.length] })),
  };
}
