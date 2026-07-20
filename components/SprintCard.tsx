import type { Sprint } from "@/lib/domain/learning";

const activityTypeLabels: Record<Sprint["activities"][number]["type"], string> = {
  reading: "Lectura",
  practice: "Práctica",
  lab: "Laboratorio",
  code: "Código",
  case_study: "Caso",
  explanation: "Explicación",
  mini_project: "Mini proyecto",
};

export function SprintCard({ sprint }: { sprint: Sprint }) {
  if (sprint.status !== "active") {
    const isCompleted = sprint.status === "completed";
    const statusLabel = isCompleted ? "COMPLETADO" : sprint.status === "remediation" ? "REMEDIACIÓN" : "BLOQUEADO";
    return <article className={`rounded border border-[#dce0d3] bg-white p-5 ${isCompleted ? "" : "opacity-75"}`}>
      <div className="flex items-center justify-between gap-4"><p className={`font-mono text-[10px] font-bold tracking-[.14em] ${isCompleted ? "text-[#6c8328]" : "text-[#7b8783]"}`}>SPRINT {String(sprint.order).padStart(2, "0")} · {statusLabel}</p><span aria-hidden>{isCompleted ? "✓" : sprint.status === "remediation" ? "↻" : "🔒"}</span></div>
      <h3 className="mt-2 font-serif text-2xl font-bold tracking-[-.04em]">{sprint.title}</h3>
      <p className="mt-2 text-sm leading-6 text-[#687571]">{sprint.objective}</p>
      <p className="mt-4 text-xs font-semibold text-[#586763]">Competencia: {sprint.competency} · {sprint.estimatedHours} h</p>
    </article>;
  }

  const isRemediation = sprint.id.includes("remediation") || sprint.title.toLocaleLowerCase().includes("remediación");
  return <article className="rounded border border-[#b9cc79] bg-white p-6 shadow-[7px_7px_0_#e8edda] sm:p-8">
    <p className="font-mono text-[11px] font-bold tracking-[.14em] text-[#dc6140]">SPRINT {String(sprint.order).padStart(2, "0")} · ACTIVO{isRemediation ? " · REMEDIACIÓN" : ""}</p>
    <h2 className="mt-3 font-serif text-3xl font-bold tracking-[-.05em]">{sprint.title}</h2>
    <p className="mt-3 leading-7 text-[#65736f]">{sprint.objective}</p>
    <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold"><span className="rounded-full bg-[#eff5d8] px-3 py-1.5">{sprint.competency}</span><span className="rounded-full bg-[#eef1ed] px-3 py-1.5">{sprint.estimatedHours} horas estimadas</span></div>
    <div className="mt-8 border-t border-[#e1e4dc] pt-6">
      <p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#7d8d26]">ACTIVIDADES</p>
      <div className="mt-4 grid gap-3">{sprint.activities.map((activity) => <div key={activity.id} className="rounded bg-[#f7f8f2] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{activity.title}</h3><span className="font-mono text-[10px] text-[#65736f]">{activityTypeLabels[activity.type]} · {activity.estimatedMinutes} min</span></div><p className="mt-2 text-sm leading-6 text-[#65736f]">{activity.description}</p><p className="mt-2 text-xs font-semibold text-[#50605c]">Resultado: {activity.expectedOutcome}</p></div>)}</div>
    </div>
    <div className="mt-8 rounded bg-[#eff5d8] p-5 sm:p-6">
      <p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#738828]">CHALLENGE PRÁCTICO</p>
      <h3 className="mt-2 text-xl font-bold">{sprint.challenge.title}</h3>
      <p className="mt-2 text-sm leading-6">{sprint.challenge.context}</p>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm">{sprint.challenge.instructions.map((instruction) => <li key={instruction}>{instruction}</li>)}</ol>
      <p className="mt-5 font-mono text-[10px] font-bold tracking-[.14em] text-[#738828]">EVIDENCIA ESPERADA</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{sprint.challenge.expectedEvidence.map((evidence) => <li key={evidence}>{evidence}</li>)}</ul>
      <p className="mt-5 font-mono text-[10px] font-bold tracking-[.14em] text-[#738828]">RÚBRICA</p>
      <div className="mt-2 divide-y divide-[#d3dfaf] border-y border-[#d3dfaf]">{sprint.challenge.rubric.map((criterion) => <div key={criterion.id} className="grid gap-1 py-3 text-sm sm:grid-cols-[1fr_auto]"><div><p className="font-bold">{criterion.name}</p><p className="mt-1 text-xs leading-5 text-[#60704b]">{criterion.description}</p></div><span className="font-mono font-bold">{criterion.weight}%</span></div>)}</div>
    </div>
  </article>;
}
