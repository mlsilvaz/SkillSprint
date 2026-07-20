import type { AdaptationResult } from "@/lib/domain/learning";

const decisionLabels: Record<AdaptationResult["decision"], string> = {
  CONTINUE: "Continuar",
  ADD_REMEDIATION: "Agregar remediación",
  REPEAT_CHALLENGE: "Repetir challenge",
  INCREASE_DIFFICULTY: "Aumentar dificultad",
  REDUCE_DIFFICULTY: "Reducir dificultad",
};

export function AdaptationComparison({ adaptation }: { adaptation: AdaptationResult }) {
  return <section className="rounded border border-[#9eae68] bg-[#f4f7e8] p-6 sm:p-8">
    <p className="font-mono text-[11px] font-bold tracking-[.14em] text-[#738828]">WHAT CHANGED AND WHY</p>
    <h2 className="mt-2 font-serif text-3xl font-bold tracking-[-.05em]">Qué cambió y por qué</h2>
    <p className="mt-3 max-w-3xl leading-7 text-[#56635f]">{adaptation.reason}</p>
    <div className="mt-7 grid gap-4 lg:grid-cols-3">
      <div className="rounded bg-white p-5"><p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#65736f]">ANTES</p><p className="mt-3 font-bold">{adaptation.originalNextSprint?.title ?? "Final de la ruta"}</p><p className="mt-2 text-sm text-[#65736f]">Siguiente sprint original</p></div>
      <div className="rounded bg-[#fff0eb] p-5"><p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#a14b35]">EVALUACIÓN</p><p className="mt-3 font-bold">{adaptation.gaps[0] ?? "Sin brecha crítica"}</p><p className="mt-2 text-sm text-[#7c5145]">Decisión: {decisionLabels[adaptation.decision]}</p></div>
      <div className="rounded bg-[#d8ee7f] p-5"><p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#536718]">DESPUÉS</p><p className="mt-3 font-bold">{adaptation.adaptedNextSprint?.title ?? (adaptation.routeCompleted ? "Ruta completada" : "Mismo challenge activo")}</p><p className="mt-2 text-sm text-[#536718]">{adaptation.recommendedAction}</p></div>
    </div>
  </section>;
}
