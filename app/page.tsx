"use client";

import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { AppNavigation } from "@/components/AppNavigation";
import { DiagnosticForm } from "@/components/DiagnosticForm";
import { Landing } from "@/components/Landing";
import { LearningGoalForm } from "@/components/LearningGoalForm";
import type { LearningGoalFormErrors, LearningGoalFormValues } from "@/components/LearningGoalForm";
import { LearningRouteView } from "@/components/LearningRouteView";
import { JourneyProgress } from "@/components/JourneyProgress";
import type {
  AdaptationResult,
  DiagnosticAnswer,
  DiagnosticQuestion,
  EvaluateEvidenceRequest,
  Evaluation,
  GenerateDiagnosticRequest,
  GenerateLearningRouteRequest,
  LearningGoal,
  LearningProfile,
  LearningRoute,
} from "@/lib/domain/learning";
import { kubernetesPartialEvidence } from "@/lib/domain/learning/fixtures/kubernetes";
import { getUserFacingApiError, invalidResponseMessage } from "@/lib/client/api-errors";
import { createSingleFlightGuard, type JourneyOperation } from "@/lib/client/journey";
import {
  applyAdaptation,
  evaluateEvidenceResponseSchema,
  evidenceSchema,
  generateDiagnosticResponseSchema,
  generateLearningRouteResponseSchema,
  learningGoalSchema,
} from "@/lib/domain/learning";

type JourneyStep = "home" | "goal" | "diagnostic" | "route";
type LoadingOperation = JourneyOperation | null;

type LearningJourneyState = {
  step: JourneyStep;
  goal: LearningGoal | null;
  questions: DiagnosticQuestion[];
  answers: Record<string, string>;
  profile: LearningProfile | null;
  route: LearningRoute | null;
  evidence: string;
  submittedEvidence: string | null;
  evaluation: Evaluation | null;
  adaptation: AdaptationResult | null;
  routeBeforeAdaptation: LearningRoute | null;
  evaluatedSprintId: string | null;
  attempts: Record<string, number>;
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
  evidence: "",
  submittedEvidence: null,
  evaluation: null,
  adaptation: null,
  routeBeforeAdaptation: null,
  evaluatedSprintId: null,
  attempts: {},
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

async function readJsonResponse(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new Error(invalidResponseMessage());
  }
}

export default function Home() {
  const [goalForm, setGoalForm] = useState<LearningGoalFormValues>(initialGoalForm);
  const [goalErrors, setGoalErrors] = useState<LearningGoalFormErrors>({});
  const [answerErrors, setAnswerErrors] = useState<Record<string, string | undefined>>({});
  const [journey, setJourney] = useState<LearningJourneyState>(initialJourney);
  const [loading, setLoading] = useState<LoadingOperation>(null);
  const [requestError, setRequestError] = useState<string>();
  const [evaluationError, setEvaluationError] = useState<string>();
  const requestGuard = useRef(createSingleFlightGuard());

  const startOperation = (operation: JourneyOperation) => {
    if (!requestGuard.current.start(operation)) return false;
    setLoading(operation);
    return true;
  };

  const finishOperation = (operation: JourneyOperation) => {
    requestGuard.current.finish(operation);
    setLoading(null);
  };

  useEffect(() => {
    if (journey.step === "home") return;
    const targetId = journey.adaptation ? "adaptation-comparison" : "journey-stage";
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(targetId);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
      target?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [journey.step, journey.adaptation]);

  const showGoal = () => {
    setRequestError(undefined);
    setJourney((current) => ({ ...current, step: "goal" }));
  };

  const updateGoal = (key: keyof LearningGoalFormValues, value: string) => {
    setGoalForm((current) => ({ ...current, [key]: value }));
    setGoalErrors((current) => ({ ...current, [key]: undefined }));
  };

  const useDemoExample = () => {
    if (loading) return;
    setGoalForm({
      skill: "Kubernetes",
      professionalGoal: "Prepare for the CKA exam",
      declaredLevel: "beginner",
      weeklyHours: "6",
      durationWeeks: "6",
      learningPreference: "practice_first",
    });
    setGoalErrors({});
    setRequestError(undefined);
  };

  const requestDiagnosticQuestions = async () => {
    const parsedGoal = parseLearningGoal(goalForm);
    setGoalErrors(parsedGoal.errors);
    if (!parsedGoal.goal) return;

    if (!startOperation("questions")) return;
    setRequestError(undefined);
    try {
      const requestBody: GenerateDiagnosticRequest = { goal: parsedGoal.goal };
      const response = await fetch("/api/diagnostic-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      const payload = await readJsonResponse(response);
      if (!response.ok) throw new Error(getUserFacingApiError(response.status, payload));
      const validated = generateDiagnosticResponseSchema.safeParse(payload);
      if (!validated.success) throw new Error(invalidResponseMessage());

      setAnswerErrors({});
      setJourney((current) => ({
        ...current,
        step: "diagnostic",
        goal: parsedGoal.goal ?? null,
        questions: validated.data.questions,
        answers: Object.fromEntries(validated.data.questions.map((question) => [question.id, current.answers[question.id] ?? ""])),
        profile: null,
        route: null,
        evidence: "",
        submittedEvidence: null,
        evaluation: null,
        adaptation: null,
        routeBeforeAdaptation: null,
        evaluatedSprintId: null,
        attempts: {},
      }));
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "The AI service is temporarily unavailable. Your progress has been preserved.");
    } finally {
      finishOperation("questions");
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

    if (!startOperation("route")) return;
    setRequestError(undefined);
    try {
      const requestBody: GenerateLearningRouteRequest = { goal: journey.goal, answers };
      const response = await fetch("/api/learning-routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      const payload = await readJsonResponse(response);
      if (!response.ok) throw new Error(getUserFacingApiError(response.status, payload));
      const validated = generateLearningRouteResponseSchema.safeParse(payload);
      if (!validated.success) throw new Error(invalidResponseMessage());

      setJourney((current) => ({
        ...current,
        step: "route",
        profile: validated.data.profile,
        route: validated.data.route,
        evidence: "",
        submittedEvidence: null,
        evaluation: null,
        adaptation: null,
        routeBeforeAdaptation: null,
        evaluatedSprintId: null,
        attempts: {},
      }));
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "The AI service is temporarily unavailable. Your progress has been preserved.");
    } finally {
      finishOperation("route");
    }
  };

  const submitDiagnostic = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void generateLearningRoute();
  };

  const updateEvidence = (value: string) => {
    setJourney((current) => ({ ...current, evidence: value }));
    setEvaluationError(undefined);
  };

  const evaluateEvidence = async () => {
    if (!journey.goal || !journey.route) return;
    const activeSprint = journey.route.sprints.find((sprint) => sprint.status === "active");
    if (!activeSprint) {
      setEvaluationError("No existe un sprint activo para evaluar.");
      return;
    }
    if (!evidenceSchema.safeParse(journey.evidence).success) {
      setEvaluationError("La evidencia debe contener entre 20 y 15.000 caracteres útiles.");
      return;
    }

    const routeBeforeAdaptation = journey.route;
    const submittedEvidence = journey.evidence;
    if (!startOperation("evidence")) return;
    setEvaluationError(undefined);
    try {
      const requestBody: EvaluateEvidenceRequest = {
        routeId: routeBeforeAdaptation.id,
        sprintId: activeSprint.id,
        skill: routeBeforeAdaptation.skill,
        professionalGoal: journey.goal.professionalGoal,
        sprint: activeSprint,
        evidence: submittedEvidence,
      };
      const response = await fetch("/api/evaluate-evidence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      const payload = await readJsonResponse(response);
      if (!response.ok) throw new Error(getUserFacingApiError(response.status, payload));
      const validated = evaluateEvidenceResponseSchema.safeParse(payload);
      if (!validated.success) throw new Error(invalidResponseMessage());

      const applied = applyAdaptation({
        route: routeBeforeAdaptation,
        sprintId: activeSprint.id,
        evaluation: validated.data.evaluation,
      });
      if (applied.adaptation.decision !== validated.data.adaptation.decision) {
        throw new Error("La recomendación no coincide con las reglas adaptativas del cliente.");
      }

      setJourney((current) => ({
        ...current,
        evidence: "",
        submittedEvidence,
        evaluation: validated.data.evaluation,
        adaptation: applied.adaptation,
        routeBeforeAdaptation,
        evaluatedSprintId: activeSprint.id,
        route: applied.route,
        attempts: { ...current.attempts, [activeSprint.id]: (current.attempts[activeSprint.id] ?? 0) + 1 },
      }));
    } catch (error) {
      setEvaluationError(error instanceof Error ? error.message : "The AI service is temporarily unavailable. Your progress has been preserved.");
    } finally {
      finishOperation("evidence");
    }
  };

  const submitEvidence = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void evaluateEvidence();
  };

  const currentStage = journey.step === "goal"
    ? 1
    : journey.step === "diagnostic"
      ? 2
      : loading === "evidence" || journey.evidence.trim()
        ? 4
        : journey.evaluation && journey.adaptation
          ? 5
          : 3;
  const demoFixturesEnabled = process.env.NODE_ENV === "development"
    && process.env.NEXT_PUBLIC_ENABLE_DEMO_FIXTURES === "true";
  const demoEvidence = demoFixturesEnabled && journey.route?.skill.toLowerCase().includes("kubernetes")
    ? kubernetesPartialEvidence
    : undefined;

  return <main className="min-h-screen overflow-x-hidden bg-[#fbfaf5] text-[#1d2928]">
    <AppNavigation isBusy={loading !== null} onHome={() => setJourney((current) => ({ ...current, step: "home" }))} onCreateRoute={showGoal} />
    {journey.step !== "home" && <JourneyProgress currentStage={currentStage} />}
    {journey.step === "home" && <Landing onStart={showGoal} />}
    {journey.step === "goal" && <LearningGoalForm values={goalForm} errors={goalErrors} onChange={updateGoal} onSubmit={submitGoal} onBack={() => setJourney((current) => ({ ...current, step: "home" }))} onUseDemoExample={useDemoExample} isLoading={loading === "questions"} requestError={requestError} onRetry={() => void requestDiagnosticQuestions()} />}
    {journey.step === "diagnostic" && <DiagnosticForm questions={journey.questions} answers={journey.answers} errors={answerErrors} onAnswerChange={updateAnswer} onSubmit={submitDiagnostic} onBack={showGoal} isLoading={loading === "route"} requestError={requestError} onRetry={() => void generateLearningRoute()} />}
    {journey.step === "route" && journey.profile && journey.route && <LearningRouteView
      profile={journey.profile}
      route={journey.route}
      routeBeforeAdaptation={journey.routeBeforeAdaptation}
      evaluatedSprintId={journey.evaluatedSprintId}
      evaluation={journey.evaluation}
      adaptation={journey.adaptation}
      evidence={journey.evidence}
      attempts={journey.attempts}
      evaluationError={evaluationError}
      isEvaluating={loading === "evidence"}
      onEvidenceChange={updateEvidence}
      onSubmitEvidence={submitEvidence}
      onEditGoal={showGoal}
      demoEvidence={demoEvidence}
      isBusy={loading !== null}
    />}
  </main>;
}
