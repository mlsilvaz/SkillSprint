import type { FormEvent } from "react";
import type { FormErrors, LearningForm as LearningFormValues } from "@/lib/types";
import { FormField } from "./FormField";

type LearningFormProps = {
  values: LearningFormValues;
  errors: FormErrors;
  onChange: (key: keyof LearningFormValues, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
  isLoading: boolean;
  requestError?: string;
  onRetry: () => void;
};

export function LearningForm({ values, errors, onChange, onSubmit, onBack, isLoading, requestError, onRetry }: LearningFormProps) {
  const durations: LearningFormValues["duration"][] = ["7 días", "14 días", "30 días"];
  return <section className="mx-auto max-w-2xl px-5 pb-16 pt-7 sm:px-8"><button onClick={onBack} className="mb-7 text-sm font-semibold text-[#667571] transition hover:text-[#1d2928]">← Volver al inicio</button><div className="rounded border border-[#dce0d3] bg-white p-6 shadow-[8px_8px_0_#eaebe2] sm:p-9"><p className="font-mono text-[11px] font-bold tracking-[.15em] text-[#dc6140]">PASO 1 DE 1</p><h1 className="mt-3 font-serif text-4xl font-bold tracking-[-.05em]">Diseña tu ruta</h1><p className="mt-2 text-[#687571]">Cuéntanos dónde estás y hacia dónde quieres avanzar.</p><form noValidate onSubmit={onSubmit} className="mt-8 space-y-5"><FormField label="Habilidad que quieres aprender" error={errors.skill}><input disabled={isLoading} aria-invalid={Boolean(errors.skill)} value={values.skill} onChange={(event) => onChange("skill", event.target.value)} placeholder="Ej. Python, inglés, liderazgo" /></FormField><div className="grid gap-5 sm:grid-cols-2"><FormField label="Nivel actual"><select disabled={isLoading} value={values.level} onChange={(event) => onChange("level", event.target.value)}><option>Principiante</option><option>Intermedio</option><option>Avanzado</option></select></FormField><FormField label="Minutos disponibles al día" error={errors.minutes}><input disabled={isLoading} aria-invalid={Boolean(errors.minutes)} inputMode="numeric" min="10" max="480" type="number" value={values.minutes} onChange={(event) => onChange("minutes", event.target.value)} placeholder="Ej. 45" /></FormField></div><FormField label="Objetivo específico" error={errors.goal}><textarea disabled={isLoading} aria-invalid={Boolean(errors.goal)} value={values.goal} onChange={(event) => onChange("goal", event.target.value)} placeholder="Ej. Crear un script para automatizar reportes" /></FormField><FormField label="Duración deseada"><div className="grid grid-cols-3 gap-2">{durations.map((option) => <button disabled={isLoading} key={option} type="button" onClick={() => onChange("duration", option)} className={`rounded border px-2 py-3 text-sm font-semibold transition ${values.duration === option ? "border-[#9bb73e] bg-[#d8ee7f]" : "border-[#d5dad1] bg-white hover:border-[#aebb87]"}`}>{option}</button>)}</div></FormField>{requestError && <div role="alert" className="rounded border border-[#f1b6a6] bg-[#fff0eb] p-4 text-sm text-[#923b27]"><p>{requestError}</p><button type="button" onClick={onRetry} className="mt-3 font-bold underline underline-offset-4">Reintentar</button></div>}<button disabled={isLoading} type="submit" className="mt-3 w-full rounded bg-[#1d2928] px-6 py-4 text-left text-sm font-bold text-white transition hover:bg-[#314443] disabled:cursor-wait disabled:opacity-70">{isLoading ? "Generando tu ruta…" : "Generar mi ruta"}<span className="float-right text-lg">{isLoading ? "…" : "→"}</span></button></form></div></section>;
}
