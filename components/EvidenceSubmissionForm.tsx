import type { FormEvent } from "react";
import type { Sprint } from "@/lib/domain/learning";

const minimumLength = 20;
const maximumLength = 15_000;

export function EvidenceSubmissionForm({
  sprint,
  evidence,
  attemptCount,
  onEvidenceChange,
  onSubmit,
  isLoading,
  error,
}: {
  sprint: Sprint;
  evidence: string;
  attemptCount: number;
  onEvidenceChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
  error?: string;
}) {
  const canSubmit = evidence.trim().length >= minimumLength && evidence.length <= maximumLength && !isLoading;

  return <section className="rounded border border-[#b9cc79] bg-white p-6 shadow-[7px_7px_0_#e8edda] sm:p-8">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="font-mono text-[11px] font-bold tracking-[.14em] text-[#dc6140]">EVIDENCIA DEL CHALLENGE</p>
        <h2 className="mt-2 font-serif text-3xl font-bold tracking-[-.05em]">Demuestra lo que construiste</h2>
      </div>
      <span className="rounded-full bg-[#eef1ed] px-3 py-1.5 text-xs font-bold">Intentos evaluados: {attemptCount}</span>
    </div>

    <div className="mt-6 rounded bg-[#eff5d8] p-5">
      <h3 className="font-bold">{sprint.challenge.title}</h3>
      <p className="mt-2 text-sm leading-6 text-[#50605c]">{sprint.challenge.context}</p>
      <p className="mt-4 font-mono text-[10px] font-bold tracking-[.14em] text-[#738828]">EVIDENCIA ESPERADA</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{sprint.challenge.expectedEvidence.map((item) => <li key={item}>{item}</li>)}</ul>
    </div>

    <div className="mt-6">
      <p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#65736f]">RÚBRICA VISIBLE</p>
      <div className="mt-2 divide-y divide-[#dce0d3] border-y border-[#dce0d3]">{sprint.challenge.rubric.map((criterion) => <div key={criterion.id} className="grid gap-1 py-3 text-sm sm:grid-cols-[1fr_auto]"><div><p className="font-bold">{criterion.name}</p><p className="mt-1 text-xs leading-5 text-[#65736f]">{criterion.description}</p></div><span className="font-mono font-bold">{criterion.weight}%</span></div>)}</div>
    </div>

    <form className="mt-7" onSubmit={onSubmit}>
      <label htmlFor="challenge-evidence" className="text-sm font-bold">Evidencia en texto, código, YAML, JSON o comandos</label>
      <textarea
        id="challenge-evidence"
        value={evidence}
        onChange={(event) => onEvidenceChange(event.target.value)}
        minLength={minimumLength}
        maxLength={maximumLength}
        rows={12}
        required
        placeholder="Pega aquí tu configuración, comandos, resultados y explicación técnica..."
        className="mt-2 min-h-64 font-mono text-sm leading-6"
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#65736f]">
        <span>Mínimo {minimumLength} caracteres</span>
        <span className={evidence.length > maximumLength ? "font-bold text-[#a13f28]" : ""}>{evidence.length.toLocaleString("es-CO")} / {maximumLength.toLocaleString("es-CO")}</span>
      </div>
      <p className="mt-4 rounded bg-[#fff4dd] p-3 text-xs leading-5 text-[#6e5723]">No envíes información confidencial, personal, propietaria ni credenciales de producción. SkillSprint utiliza evaluación formativa asistida por IA.</p>
      {error && <p role="alert" className="mt-4 rounded border border-[#e3a18f] bg-[#fff0eb] p-3 text-sm font-semibold text-[#8b3d29]">{error}</p>}
      <button type="submit" disabled={!canSubmit} className="mt-5 rounded bg-[#1d2928] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#31413e] disabled:cursor-not-allowed disabled:opacity-50">
        {isLoading ? "Evaluando evidencia..." : "Submit evidence"}
      </button>
    </form>
  </section>;
}
