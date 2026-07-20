import type { DiagnosticResult } from "@/lib/domain/learning";

const estimatedLevelLabels: Record<DiagnosticResult["estimatedLevel"], string> = {
  beginner: "Principiante",
  intermediate: "Intermedio",
  advanced: "Avanzado",
};

function InsightList({ title, items, tone }: { title: string; items: string[]; tone: "positive" | "gap" | "priority" }) {
  const colors = tone === "positive" ? "bg-[#eff5d8] text-[#50641a]" : tone === "gap" ? "bg-[#fff0eb] text-[#8b3d29]" : "bg-[#eef1ed] text-[#42514e]";
  return <div><p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#65736f]">{title}</p><div className="mt-3 flex flex-wrap gap-2">{items.map((item) => <span key={item} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${colors}`}>{item}</span>)}</div></div>;
}

export function DiagnosticSummary({ diagnostic }: { diagnostic: DiagnosticResult }) {
  return <section className="rounded border border-[#dce0d3] bg-white p-6 sm:p-8">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="font-mono text-[11px] font-bold tracking-[.14em] text-[#dc6140]">DIAGNÓSTICO</p><h2 className="mt-2 font-serif text-3xl font-bold tracking-[-.05em]">Tu punto de partida</h2></div>
      <div className="rounded bg-[#d8ee7f] px-4 py-3 text-right"><p className="font-mono text-[9px] font-bold tracking-[.12em]">NIVEL ESTIMADO</p><p className="mt-1 font-bold">{estimatedLevelLabels[diagnostic.estimatedLevel]}</p></div>
    </div>
    <p className="mt-5 max-w-3xl leading-7 text-[#61706d]">{diagnostic.summary}</p>
    <div className="mt-7 grid gap-6 lg:grid-cols-3">
      <InsightList title="FORTALEZAS" items={diagnostic.strengths} tone="positive" />
      <InsightList title="BRECHAS" items={diagnostic.gaps} tone="gap" />
      <InsightList title="PRIORIDADES" items={diagnostic.priorityCompetencies} tone="priority" />
    </div>
  </section>;
}
