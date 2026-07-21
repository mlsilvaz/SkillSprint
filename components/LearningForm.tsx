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
  const durationLabels: Record<LearningFormValues["duration"], string> = { "7 días": "7 days", "14 días": "14 days", "30 días": "30 days" };
  return <section className="mx-auto max-w-2xl px-5 pb-16 pt-7 sm:px-8"><button onClick={onBack} className="mb-7 text-sm font-semibold text-[#667571] transition hover:text-[#1d2928]">← Back to home</button><div className="rounded border border-[#dce0d3] bg-white p-6 shadow-[8px_8px_0_#eaebe2] sm:p-9"><p className="font-mono text-[11px] font-bold tracking-[.15em] text-[#dc6140]">STEP 1 OF 1</p><h1 className="mt-3 font-serif text-4xl font-bold tracking-[-.05em]">Design your route</h1><p className="mt-2 text-[#687571]">Tell us where you are and where you want to go.</p><form noValidate onSubmit={onSubmit} className="mt-8 space-y-5"><FormField label="Skill you want to learn" error={errors.skill}><input disabled={isLoading} aria-invalid={Boolean(errors.skill)} value={values.skill} onChange={(event) => onChange("skill", event.target.value)} placeholder="E.g. Python, English, leadership" /></FormField><div className="grid gap-5 sm:grid-cols-2"><FormField label="Current level"><select disabled={isLoading} value={values.level} onChange={(event) => onChange("level", event.target.value)}><option value="Principiante">Beginner</option><option value="Intermedio">Intermediate</option><option value="Avanzado">Advanced</option></select></FormField><FormField label="Minutes available per day" error={errors.minutes}><input disabled={isLoading} aria-invalid={Boolean(errors.minutes)} inputMode="numeric" min="10" max="480" type="number" value={values.minutes} onChange={(event) => onChange("minutes", event.target.value)} placeholder="E.g. 45" /></FormField></div><FormField label="Specific goal" error={errors.goal}><textarea disabled={isLoading} aria-invalid={Boolean(errors.goal)} value={values.goal} onChange={(event) => onChange("goal", event.target.value)} placeholder="E.g. Build a script to automate reports" /></FormField><FormField label="Desired duration"><div className="grid grid-cols-3 gap-2">{durations.map((option) => <button disabled={isLoading} key={option} type="button" onClick={() => onChange("duration", option)} className={`rounded border px-2 py-3 text-sm font-semibold transition ${values.duration === option ? "border-[#9bb73e] bg-[#d8ee7f]" : "border-[#d5dad1] bg-white hover:border-[#aebb87]"}`}>{durationLabels[option]}</button>)}</div></FormField>{requestError && <div role="alert" className="rounded border border-[#f1b6a6] bg-[#fff0eb] p-4 text-sm text-[#923b27]"><p>{requestError}</p><button type="button" onClick={onRetry} className="mt-3 font-bold underline underline-offset-4">Try again</button></div>}<button disabled={isLoading} type="submit" className="mt-3 w-full rounded bg-[#1d2928] px-6 py-4 text-left text-sm font-bold text-white transition hover:bg-[#314443] disabled:cursor-wait disabled:opacity-70">{isLoading ? "Generating your route…" : "Generate my route"}<span className="float-right text-lg">{isLoading ? "…" : "→"}</span></button></form></div></section>;
}
