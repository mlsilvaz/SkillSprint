import type { Evaluation, PracticalChallenge } from "@/lib/domain/learning";

const masteryLabels: Record<Evaluation["mastery"], string> = {
  not_mastered: "Aún no demostrado",
  partial: "Dominio parcial",
  mastered: "Dominio formativo alcanzado",
};

export function EvaluationResult({ evaluation, challenge }: { evaluation: Evaluation; challenge: PracticalChallenge }) {
  const rubricById = new Map(challenge.rubric.map((criterion) => [criterion.id, criterion]));
  const scoreTone = evaluation.score >= 80 ? "bg-[#d8ee7f]" : evaluation.score >= 50 ? "bg-[#fff0c7]" : "bg-[#ffdcd2]";

  return <section className="rounded border border-[#dce0d3] bg-white p-6 sm:p-8">
    <div className="flex flex-wrap items-start justify-between gap-5">
      <div><p className="font-mono text-[11px] font-bold tracking-[.14em] text-[#dc6140]">EVALUACIÓN FORMATIVA</p><h2 className="mt-2 font-serif text-3xl font-bold tracking-[-.05em]">Resultado de tu evidencia</h2></div>
      <div className={`rounded px-5 py-4 text-right ${scoreTone}`}><p className="font-mono text-[9px] font-bold tracking-[.12em]">SCORE PONDERADO</p><p className="mt-1 text-3xl font-black">{evaluation.score}<span className="text-base">/100</span></p><p className="mt-1 text-xs font-bold">{masteryLabels[evaluation.mastery]}</p></div>
    </div>

    <div className="mt-7 grid gap-3">{evaluation.criteria.map((criterion) => <div key={criterion.criterionId} className="rounded bg-[#f7f8f2] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{rubricById.get(criterion.criterionId)?.name ?? criterion.criterionId}</p><span className="font-mono text-sm font-bold">{criterion.score}/100</span></div><p className="mt-2 text-sm leading-6 text-[#61706d]">{criterion.feedback}</p></div>)}</div>

    <div className="mt-7 grid gap-6 md:grid-cols-2">
      <div><p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#5f7520]">FORTALEZAS</p><ul className="mt-3 list-disc space-y-2 pl-5 text-sm">{evaluation.strengths.map((strength) => <li key={strength}>{strength}</li>)}</ul></div>
      <div><p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#a14b35]">BRECHAS</p><ul className="mt-3 list-disc space-y-2 pl-5 text-sm">{evaluation.gaps.map((gap) => <li key={gap}>{gap}</li>)}</ul></div>
    </div>
    <div className="mt-7 border-t border-[#dce0d3] pt-5"><p className="font-bold">Retroalimentación general</p><p className="mt-2 leading-7 text-[#61706d]">{evaluation.feedback}</p></div>
    <p className="mt-5 text-xs leading-5 text-[#66736f]">SkillSprint provides AI-assisted formative feedback. Results do not constitute professional certification or academic accreditation.</p>
  </section>;
}
