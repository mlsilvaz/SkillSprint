"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { AppNavigation } from "@/components/AppNavigation";
import { DiagnosticForm } from "@/components/DiagnosticForm";
import { Landing } from "@/components/Landing";
import { LearningGoalForm } from "@/components/LearningGoalForm";
import type { LearningGoalFormErrors, LearningGoalFormValues } from "@/components/LearningGoalForm";
import { LearningRouteView } from "@/components/LearningRouteView";
import type {
  DiagnosticAnswer,
  DiagnosticQuestion,
  GenerateDiagnosticRequest,
  GenerateLearningRouteRequest,
  LearningGoal,
  LearningProfile,
  LearningRoute,
} from "@/lib/domain/learning";
import { generateDiagnosticResponseSchema, generateLearningRouteResponseSchema, learningGoalSchema } from "@/lib/domain/learning";

type JourneyStep = "home" | "goal" | "diagnostic" | "route";
type LoadingOperation = "questions" | "route" | null;

type LearningJourneyState = {
  step: JourneyStep;
  goal: LearningGoal | null;
  questions: DiagnosticQuestion[];
  answers: Record<string, string>;
  profile: LearningProfile | null;
  route: LearningRoute | null;
};

const initialGoalForm: LearningGoalFormValues = {
  skill: "",
  professionalGoal: "",
  declaredLevel: "beginner",
  weeklyHours: "6",
  durationWeeks: "6",
  learningPreference: "practice_first",
};

const initialJourney: LearningJourneyState = {
  step: "home",
  goal: null,
  questions: [],
  answers: {},
  profile: null,
  route: null,
};

function parseLearningGoal(values: LearningGoalFormValues): { goal?: LearningGoal; errors: LearningGoalFormErrors } {
  const errors: LearningGoalFormErrors = {};
  const skill = values.skill.trim();
  const professionalGoal = values.professionalGoal.trim();
  const weeklyHours = Number(values.weeklyHours);
  const durationWeeks = Number(values.durationWeeks);

  if (skill.length < 3 || skill.length > 120) errors.skill = "Ingresa entre 3 y 120 caracteres.";
  if (professionalGoal.length < 10 || professionalGoal.length > 500) errors.professionalGoal = "Describe el objetivo en 10 a 500 caracteres.";
  if (!Number.isInteger(weeklyHours) || weeklyHours < 1 || weeklyHours > 40) errors.weeklyHours = "Ingresa un entero entre 1 y 40.";
  if (!Number.isInteger(durationWeeks) || durationWeeks < 1 || durationWeeks > 24) errors.durationWeeks = "Ingresa un entero entre 1 y 24.";
  if (Object.keys(errors).length > 0) return { errors };

  const parsed = learningGoalSchema.safeParse({
    skill,
    professionalGoal,
    declaredLevel: values.declaredLevel,
    weeklyHours,
    durationWeeks,
    learningPreference: values.learningPreference,
  });
  return parsed.success ? { goal: parsed.data, errors } : { errors: { professionalGoal: "Revisa los datos del objetivo." } };
}

function getApiError(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object" && "error" in payload && typeof (payload as { error?: unknown }).error === "string") {
    return (payload as { error: string }).error;
  }
  return fallback;
}

async function readJsonResponse(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new Error("El servidor devolvió una respuesta no válida.");
  }
}

export default function Home() {
  const [goalForm, setGoalForm] = useState<LearningGoalFormValues>(initialGoalForm);
  const [goalErrors, setGoalErrors] = useState<LearningGoalFormErrors>({});
  const [answerErrors, setAnswerErrors] = useState<Record<string, string | undefined>>({});
  const [journey, setJourney] = useState<LearningJourneyState>(initialJourney);
  const [loading, setLoading] = useState<LoadingOperation>(null);
  const [requestError, setRequestError] = useState<string>();

  const showGoal = () => {
    setRequestError(undefined);
    setJourney((current) => ({ ...current, step: "goal" }));
  };

  const updateGoal = (key: keyof LearningGoalFormValues, value: string) => {
    setGoalForm((current) => ({ ...current, [key]: value }));
    setGoalErrors((current) => ({ ...current, [key]: undefined }));
  };

  const requestDiagnosticQuestions = async () => {
    const parsedGoal = parseLearningGoal(goalForm);
    setGoalErrors(parsedGoal.errors);
    if (!parsedGoal.goal) return;

    setLoading("questions");
    setRequestError(undefined);
    try {
      const requestBody: GenerateDiagnosticRequest = { goal: parsedGoal.goal };
      const response = await fetch("/api/diagnostic-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      const payload = await readJsonResponse(response);
      if (!response.ok) throw new Error(getApiError(payload, "No fue posible crear el diagnóstico."));
      const validated = generateDiagnosticResponseSchema.safeParse(payload);
      if (!validated.success) throw new Error("El diagnóstico recibido no tiene la estructura esperada.");

      setAnswerErrors({});
      setJourney((current) => ({
        ...current,
        step: "diagnostic",
        goal: parsedGoal.goal ?? null,
        questions: validated.data.questions,
        answers: Object.fromEntries(validated.data.questions.map((question) => [question.id, current.answers[question.id] ?? ""])),
        profile: null,
        route: null,
      }));
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "No fue posible crear el diagnóstico. Inténtalo de nuevo.");
    } finally {
      setLoading(null);
    }
  };

  const submitGoal = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void requestDiagnosticQuestions();
  };

  const updateAnswer = (questionId: string, answer: string) => {
    setJourney((current) => ({ ...current, answers: { ...current.answers, [questionId]: answer } }));
    setAnswerErrors((current) => ({ ...current, [questionId]: undefined }));
  };

  const generateLearningRoute = async () => {
    if (!journey.goal) {
      setJourney((current) => ({ ...current, step: "goal" }));
      return;
    }

    const errors: Record<string, string> = {};
    const answers: DiagnosticAnswer[] = journey.questions.map((question) => {
      const answer = journey.answers[question.id]?.trim() ?? "";
      if (!answer) errors[question.id] = "Responde esta pregunta antes de continuar.";
      return { questionId: question.id, answer };
    });
    setAnswerErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading("route");
    setRequestError(undefined);
    try {
      const requestBody: GenerateLearningRouteRequest = { goal: journey.goal, answers };
      const response = await fetch("/api/learning-routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      const payload = await readJsonResponse(response);
      if (!response.ok) throw new Error(getApiError(payload, "No fue posible generar la ruta."));
      const validated = generateLearningRouteResponseSchema.safeParse(payload);
      if (!validated.success) throw new Error("La ruta recibida no tiene la estructura esperada.");

      setJourney((current) => ({ ...current, step: "route", profile: validated.data.profile, route: validated.data.route }));
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "No fue posible generar la ruta. Inténtalo de nuevo.");
    } finally {
      setLoading(null);
    }
  };

  const submitDiagnostic = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void generateLearningRoute();
  };

  return <main className="min-h-screen overflow-x-hidden bg-[#fbfaf5] text-[#1d2928]">
    <AppNavigation onHome={() => setJourney((current) => ({ ...current, step: "home" }))} onCreateRoute={showGoal} />
    {journey.step === "home" && <Landing onStart={showGoal} />}
    {journey.step === "goal" && <LearningGoalForm values={goalForm} errors={goalErrors} onChange={updateGoal} onSubmit={submitGoal} onBack={() => setJourney((current) => ({ ...current, step: "home" }))} isLoading={loading === "questions"} requestError={requestError} onRetry={() => void requestDiagnosticQuestions()} />}
    {journey.step === "diagnostic" && <DiagnosticForm questions={journey.questions} answers={journey.answers} errors={answerErrors} onAnswerChange={updateAnswer} onSubmit={submitDiagnostic} onBack={showGoal} isLoading={loading === "route"} requestError={requestError} onRetry={() => void generateLearningRoute()} />}
    {journey.step === "route" && journey.profile && journey.route && <LearningRouteView profile={journey.profile} route={journey.route} onEditGoal={showGoal} />}
  </main>;
}
