import type { LearningProfile, LearningRoute } from "@/lib/domain/learning";
import { DiagnosticSummary } from "./DiagnosticSummary";
import { SprintCard } from "./SprintCard";

export function LearningRouteView({ profile, route, onEditGoal }: { profile: LearningProfile; route: LearningRoute; onEditGoal: () => void }) {
  return <section className="mx-auto max-w-6xl px-5 pb-16 pt-7 sm:px-8">
    <div className="flex flex-wrap items-start justify-between gap-5 border-b border-[#dce0d3] pb-8">
      <div><p className="font-mono text-[11px] font-bold tracking-[.14em] text-[#dc6140]">PASO 3 DE 3 · RUTA GENERADA CON IA</p><h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold tracking-[-.05em] sm:text-5xl">{route.title}</h1><p className="mt-4 max-w-3xl text-[#687571]">{route.summary}</p><p className="mt-3 max-w-3xl text-sm font-semibold text-[#50605c]">Resultado final: {route.finalOutcome}</p></div>
      <button onClick={onEditGoal} className="rounded border border-[#b9c1b5] bg-white px-4 py-2.5 text-sm font-bold transition hover:bg-[#f2f4eb]">Editar objetivo</button>
    </div>
    <div className="mt-7 flex flex-wrap gap-2"><span className="rounded-full bg-[#d8ee7f] px-3 py-1.5 text-xs font-bold">{route.estimatedWeeks} semanas</span>{route.competencies.map((competency) => <span key={competency} className="rounded-full bg-[#eef1ed] px-3 py-1.5 text-xs font-semibold">{competency}</span>)}</div>
    <div className="mt-8"><DiagnosticSummary diagnostic={profile.diagnostic} /></div>
    <div className="mt-10"><p className="font-mono text-[11px] font-bold tracking-[.14em] text-[#7d8d26]">TU RUTA POR SPRINTS</p><div className="mt-4 grid gap-6">{route.sprints.map((sprint) => <SprintCard key={sprint.id} sprint={sprint} />)}</div></div>
  </section>;
}
