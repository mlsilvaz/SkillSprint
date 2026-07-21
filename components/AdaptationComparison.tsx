import type { AdaptationResult, Evaluation } from "@/lib/domain/learning";

const decisionLabels: Record<AdaptationResult["decision"], string> = {
  CONTINUE: "Continuar",
  ADD_REMEDIATION: "Agregar remediación",
  REPEAT_CHALLENGE: "Repetir challenge",
  INCREASE_DIFFICULTY: "Aumentar dificultad",
  REDUCE_DIFFICULTY: "Reducir dificultad",
};

const decisionExplanations: Record<AdaptationResult["decision"], string> = {
  CONTINUE: "The evidence met the formative mastery threshold, so the next planned sprint is now active.",
  ADD_REMEDIATION: "A focused remediation sprint was inserted before continuing.",
  REPEAT_CHALLENGE: "The same challenge remains active so the identified gaps can be corrected and resubmitted.",
  INCREASE_DIFFICULTY: "The route recommends a higher level of difficulty.",
  REDUCE_DIFFICULTY: "The route recommends a lower level of difficulty.",
};

const masteryLabels: Record<Evaluation["mastery"], string> = {
  not_mastered: "Not yet demonstrated",
  partial: "Partial mastery",
  mastered: "Formative mastery",
};

export function AdaptationComparison({ adaptation, evaluation }: { adaptation: AdaptationResult; evaluation: Evaluation }) {
  return <section id="adaptation-comparison" tabIndex={-1} className="scroll-mt-4 rounded border border-[#9eae68] bg-[#f4f7e8] p-6 outline-none sm:p-8">
    <p className="font-mono text-[11px] font-bold tracking-[.14em] text-[#738828]">WHAT CHANGED AND WHY</p>
    <h2 className="mt-2 font-serif text-3xl font-bold tracking-[-.05em]">Qué cambió y por qué</h2>
    <p className="mt-3 max-w-3xl leading-7 text-[#56635f]">{adaptation.reason}</p>
    <div className="mt-7 grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div className="min-w-0 rounded bg-white p-5"><p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#65736f]">ORIGINAL NEXT SPRINT</p><p className="mt-3 break-words font-bold">{adaptation.originalNextSprint?.title ?? "End of the original route"}</p><p className="mt-2 break-words text-sm leading-5 text-[#65736f]">{adaptation.originalNextSprint?.objective ?? "No additional sprint was planned."}</p></div>
      <div className="min-w-0 rounded bg-[#fff0eb] p-5"><p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#a14b35]">EVIDENCE RESULT</p><p className="mt-3 text-2xl font-black">{evaluation.score}/100</p><p className="mt-1 text-sm font-bold text-[#7c5145]">{masteryLabels[evaluation.mastery]}</p><p className="mt-3 break-words text-sm text-[#7c5145]">Main gap: {adaptation.gaps[0] ?? "No critical gap"}</p></div>
      <div className="min-w-0 rounded bg-[#f3e8be] p-5"><p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#725d18]">ADAPTATION DECISION</p><p className="mt-3 font-bold">{decisionLabels[adaptation.decision]}</p><p className="mt-1 font-mono text-[10px] text-[#725d18]">{adaptation.decision}</p><p className="mt-3 break-words text-sm leading-5 text-[#655520]">{decisionExplanations[adaptation.decision]}</p></div>
      <div className="min-w-0 rounded bg-[#d8ee7f] p-5"><p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#536718]">UPDATED NEXT SPRINT</p><p className="mt-3 break-words font-bold">{adaptation.adaptedNextSprint?.title ?? (adaptation.routeCompleted ? "Route completed" : "Same challenge remains active")}</p><p className="mt-2 break-words text-sm leading-5 text-[#536718]">{adaptation.adaptedNextSprint?.objective ?? adaptation.recommendedAction}</p><p className="mt-3 break-words text-xs font-bold text-[#536718]">Next action: {adaptation.recommendedAction}</p></div>
    </div>
  </section>;
}
