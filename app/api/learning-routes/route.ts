import { NextResponse } from "next/server";
import { createMockRoute } from "@/lib/mock-data";
import type { LearningRoute, RouteRequest } from "@/lib/types";

const levels = ["Principiante", "Intermedio", "Avanzado"] as const;
const durations = [7, 14, 30];

const routeSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "description", "goal", "level", "durationDays", "modules"],
  properties: {
    title: { type: "string" }, description: { type: "string" }, goal: { type: "string" },
    level: { type: "string", enum: [...levels] }, durationDays: { type: "integer" },
    modules: { type: "array", items: { type: "object", additionalProperties: false, required: ["day", "title", "objective", "activities", "challenge", "expectedResult"], properties: { day: { type: "integer" }, title: { type: "string" }, objective: { type: "string" }, activities: { type: "array", items: { type: "string" } }, challenge: { type: "string" }, expectedResult: { type: "string" } } } },
  },
};

function isText(value: unknown): value is string { return typeof value === "string" && value.trim().length > 0; }

function parseRequest(value: unknown): RouteRequest | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  if (!isText(input.skill) || !isText(input.goal) || !levels.includes(input.level as RouteRequest["level"]) || !Number.isInteger(input.minutesPerDay) || !durations.includes(input.durationDays as number)) return null;
  const minutesPerDay = input.minutesPerDay as number;
  if (minutesPerDay < 10 || minutesPerDay > 480) return null;
  return { skill: input.skill.trim(), level: input.level as RouteRequest["level"], goal: input.goal.trim(), minutesPerDay, durationDays: input.durationDays as number };
}

function isLearningRoute(value: unknown, input: RouteRequest): value is LearningRoute {
  if (!value || typeof value !== "object") return false;
  const route = value as Record<string, unknown>;
  if (!isText(route.title) || !isText(route.description) || !isText(route.goal) || route.level !== input.level || route.durationDays !== input.durationDays || !Array.isArray(route.modules) || route.modules.length !== input.durationDays) return false;
  return route.modules.every((module, index) => {
    if (!module || typeof module !== "object") return false;
    const item = module as Record<string, unknown>;
    return item.day === index + 1 && isText(item.title) && isText(item.objective) && Array.isArray(item.activities) && item.activities.length > 0 && item.activities.every(isText) && isText(item.challenge) && isText(item.expectedResult);
  });
}

function getOutputText(response: unknown): string | null {
  if (!response || typeof response !== "object") return null;
  const data = response as { output_text?: unknown; output?: unknown };
  if (isText(data.output_text)) return data.output_text;
  if (!Array.isArray(data.output)) return null;
  for (const output of data.output) {
    if (!output || typeof output !== "object") continue;
    const content = (output as { content?: unknown }).content;
    if (!Array.isArray(content)) continue;
    for (const item of content) if (item && typeof item === "object" && isText((item as { text?: unknown }).text)) return (item as { text: string }).text;
  }
  return null;
}

export async function POST(request: Request) {
  let input: RouteRequest | null = null;
  try { input = parseRequest(await request.json()); } catch { return NextResponse.json({ error: "La solicitud no contiene JSON válido." }, { status: 400 }); }
  if (!input) return NextResponse.json({ error: "Completa todos los campos con valores válidos." }, { status: 400 });

  if (!process.env.OPENAI_API_KEY) return NextResponse.json({ route: createMockRoute(input), source: "fallback" });

  const prompt = `Eres un diseñador experto de rutas de aprendizaje. Genera una ruta concreta, progresiva y práctica. Adapta el contenido al nivel, objetivo y tiempo disponible. Incluye actividades realizables y un reto práctico por módulo. Devuelve únicamente JSON válido y respeta exactamente el esquema solicitado. Crea exactamente ${input.durationDays} módulos, uno por día, y escribe todo en español. Datos: skill=${input.skill}; nivel=${input.level}; objetivo=${input.goal}; minutos disponibles por día=${input.minutesPerDay}; duración=${input.durationDays} días.`;
  try {
    const openAiResponse = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4.1-mini", input: prompt, max_output_tokens: Math.min(12000, input.durationDays * 420), text: { format: { type: "json_schema", name: "learning_route", strict: true, schema: routeSchema } } }) });
    if (!openAiResponse.ok) throw new Error(`OpenAI respondió con estado ${openAiResponse.status}.`);
    const raw = getOutputText(await openAiResponse.json());
    if (!raw) throw new Error("OpenAI no devolvió contenido JSON.");
    const route: unknown = JSON.parse(raw);
    if (!isLearningRoute(route, input)) throw new Error("OpenAI devolvió una ruta con una estructura no válida.");
    return NextResponse.json({ route, source: "ai" });
  } catch (error) {
    console.error("Route generation failed", error);
    return NextResponse.json({ error: "No fue posible generar la ruta con IA. Revisa la configuración e inténtalo de nuevo." }, { status: 502 });
  }
}
