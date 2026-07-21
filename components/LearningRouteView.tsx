import type { FormEvent } from "react";
import type { AdaptationResult, Evaluation, LearningProfile, LearningRoute } from "@/lib/domain/learning";
import { AdaptationComparison } from "./AdaptationComparison";
import { DiagnosticSummary } from "./DiagnosticSummary";
import { EvidenceSubmissionForm } from "./EvidenceSubmissionForm";
import { EvaluationResult } from "./EvaluationResult";
import { SprintCard } from "./SprintCard";
import { calculateRouteProgress } from "@/lib/client/journey";

export function LearningRouteView({
  profile,
  route,
  routeBeforeAdaptation,
  evaluatedSprintId,
  evaluation,
  adaptation,
  evidence,
  attempts,
  evaluationError,
  isEvaluating,
  onEvidenceChange,
  onSubmitEvidence,
  onEditGoal,
  demoEvidence,
  isBusy,
}: {
  profile: LearningProfile;
  route: LearningRoute;
  routeBeforeAdaptation: LearningRoute | null;
  evaluatedSprintId: string | null;
  evaluation: Evaluation | null;
  adaptation: AdaptationResult | null;
  evidence: string;
  attempts: Record<string, number>;
  evaluationError?: string;
  isEvaluating: boolean;
  onEvidenceChange: (value: string) => void;
  onSubmitEvidence: (event: FormEvent<HTMLFormElement>) => void;
  onEditGoal: () => void;
  demoEvidence?: string;
  isBusy: boolean;
}) {
  const activeSprint = route.sprints.find((sprint) => sprint.status === "active");
  const evaluatedSprint = routeBeforeAdaptation?.sprints.find((sprint) => sprint.id === evaluatedSprintId);
  const progress = calculateRouteProgress(route);

  return <section id="journey-stage" tabIndex={-1} className="mx-auto max-w-6xl scroll-mt-4 px-5 pb-16 pt-7 outline-none sm:px-8">
    <div className="flex flex-wrap items-start justify-between gap-5 border-b border-[#dce0d3] pb-8">
      <div><p className="font-mono text-[11px] font-bold tracking-[.14em] text-[#dc6140]">RUTA ADAPTATIVA · GPT-5.6</p><h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold tracking-[-.05em] sm:text-5xl">{route.title}</h1><p className="mt-4 max-w-3xl text-[#687571]">{route.summary}</p><p className="mt-3 max-w-3xl text-sm font-semibold text-[#50605c]">Resultado final: {route.finalOutcome}</p></div>
      <button type="button" disabled={isBusy} onClick={onEditGoal} className="rounded border border-[#b9c1b5] bg-white px-4 py-2.5 text-sm font-bold transition hover:bg-[#f2f4eb] disabled:cursor-not-allowed disabled:opacity-50">Editar objetivo</button>
    </div>

    <div className="mt-7 grid gap-4 rounded border border-[#dce0d3] bg-white p-5 sm:grid-cols-[1fr_auto] sm:items-center">
      <div><div className="flex items-center justify-between text-xs font-bold"><span>Progreso de la ruta actualizada</span><span>{progress.percentage}%</span></div><div role="progressbar" aria-label="Progreso de la ruta" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percentage} className="mt-2 h-2 overflow-hidden rounded-full bg-[#e7eae2]"><div className="h-full rounded-full bg-[#9ab63b] transition-all" style={{ width: `${progress.percentage}%` }} /></div></div>
      <span className="text-xs font-semibold text-[#65736f]">{progress.completed} de {progress.total} sprints completados</span>
    </div>

    <div className="mt-7 flex flex-wrap gap-2"><span className="rounded-full bg-[#d8ee7f] px-3 py-1.5 text-xs font-bold">{route.estimatedWeeks} semanas</span>{route.competencies.map((competency) => <span key={competency} className="rounded-full bg-[#eef1ed] px-3 py-1.5 text-xs font-semibold">{competency}</span>)}</div>
    <div className="mt-8"><DiagnosticSummary diagnostic={profile.diagnostic} /></div>

    {evaluation && evaluatedSprint && <div className="mt-10"><EvaluationResult evaluation={evaluation} challenge={evaluatedSprint.challenge} /></div>}
    {adaptation && evaluation && <div className="mt-6"><AdaptationComparison adaptation={adaptation} evaluation={evaluation} /></div>}

    <div className="mt-10"><p className="font-mono text-[11px] font-bold tracking-[.14em] text-[#7d8d26]">TU RUTA POR SPRINTS</p><div className="mt-4 grid gap-6">{route.sprints.map((sprint) => <SprintCard key={sprint.id} sprint={sprint} />)}</div></div>

    {activeSprint ? <div className="mt-10"><EvidenceSubmissionForm sprint={activeSprint} evidence={evidence} attemptCount={attempts[activeSprint.id] ?? 0} onEvidenceChange={onEvidenceChange} onSubmit={onSubmitEvidence} isLoading={isEvaluating} error={evaluationError} demoEvidence={demoEvidence} /></div> : <div className="mt-10 rounded border border-[#9eae68] bg-[#eff5d8] p-6"><p className="font-serif text-2xl font-bold">Ruta completada</p><p className="mt-2 text-sm text-[#56635f]">No quedan sprints activos. Revisa la retroalimentación formativa y el resultado final de la ruta.</p></div>}
  </section>;
}
