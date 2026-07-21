import type { FormEvent } from "react";
import type { DeclaredLevel, LearningPreference } from "@/lib/domain/learning";
import { FormField } from "./FormField";
import { AIProcessingStatus } from "./AIProcessingStatus";

export type LearningGoalFormValues = {
  skill: string;
  professionalGoal: string;
  declaredLevel: DeclaredLevel;
  weeklyHours: string;
  durationWeeks: string;
  learningPreference: LearningPreference;
};

export type LearningGoalFormErrors = Partial<Record<keyof LearningGoalFormValues, string>>;

type LearningGoalFormProps = {
  values: LearningGoalFormValues;
  errors: LearningGoalFormErrors;
  onChange: (key: keyof LearningGoalFormValues, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
  onUseDemoExample: () => void;
  isLoading: boolean;
  requestError?: string;
  onRetry: () => void;
};

export function LearningGoalForm({ values, errors, onChange, onSubmit, onBack, onUseDemoExample, isLoading, requestError, onRetry }: LearningGoalFormProps) {
  return <section id="journey-stage" tabIndex={-1} className="mx-auto max-w-2xl scroll-mt-4 px-5 pb-16 pt-7 outline-none sm:px-8">
    <button type="button" onClick={onBack} disabled={isLoading} className="mb-7 text-sm font-semibold text-[#667571] transition hover:text-[#1d2928] disabled:cursor-not-allowed disabled:opacity-50">← Volver al inicio</button>
    <div className="rounded border border-[#dce0d3] bg-white p-6 shadow-[8px_8px_0_#eaebe2] sm:p-9">
      <p className="font-mono text-[11px] font-bold tracking-[.15em] text-[#dc6140]">STAGE 1 OF 5</p>
      <h1 className="mt-3 font-serif text-4xl font-bold tracking-[-.05em]">Define tu objetivo</h1>
      <p className="mt-2 text-[#687571]">Cuéntanos qué quieres lograr y cuánto tiempo puedes dedicarle.</p>
      <button type="button" onClick={onUseDemoExample} disabled={isLoading} className="mt-5 rounded border border-[#b9c1b5] bg-[#f7f8f2] px-4 py-2 text-xs font-bold text-[#455450] transition hover:bg-[#eff5d8] disabled:opacity-50">Use demo example</button>
      <p className="mt-2 text-xs text-[#687571]">Fills the form with a Kubernetes example. It does not start the AI diagnostic.</p>
      <form noValidate onSubmit={onSubmit} className="mt-8 space-y-5">
        <FormField id="learning-skill" label="Habilidad que quieres desarrollar" error={errors.skill}>
          <input id="learning-skill" disabled={isLoading} aria-invalid={Boolean(errors.skill)} aria-describedby={errors.skill ? "learning-skill-error" : undefined} maxLength={120} value={values.skill} onChange={(event) => onChange("skill", event.target.value)} placeholder="Ej. Kubernetes" />
        </FormField>
        <FormField id="professional-goal" label="Objetivo profesional" error={errors.professionalGoal}>
          <textarea id="professional-goal" disabled={isLoading} aria-invalid={Boolean(errors.professionalGoal)} aria-describedby={errors.professionalGoal ? "professional-goal-error" : undefined} maxLength={500} value={values.professionalGoal} onChange={(event) => onChange("professionalGoal", event.target.value)} placeholder="Ej. Prepararme para presentar el examen CKA" />
        </FormField>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="declared-level" label="Nivel declarado">
            <select id="declared-level" disabled={isLoading} value={values.declaredLevel} onChange={(event) => onChange("declaredLevel", event.target.value)}>
              <option value="beginner">Principiante</option>
              <option value="intermediate">Intermedio</option>
              <option value="advanced">Avanzado</option>
            </select>
          </FormField>
          <FormField id="learning-preference" label="Preferencia de aprendizaje">
            <select id="learning-preference" disabled={isLoading} value={values.learningPreference} onChange={(event) => onChange("learningPreference", event.target.value)}>
              <option value="practice_first">Práctica primero</option>
              <option value="theory_first">Teoría primero</option>
              <option value="balanced">Equilibrado</option>
            </select>
          </FormField>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="weekly-hours" label="Horas disponibles por semana" error={errors.weeklyHours}>
            <input id="weekly-hours" disabled={isLoading} aria-invalid={Boolean(errors.weeklyHours)} aria-describedby={errors.weeklyHours ? "weekly-hours-error" : undefined} type="number" inputMode="numeric" min="1" max="40" value={values.weeklyHours} onChange={(event) => onChange("weeklyHours", event.target.value)} />
          </FormField>
          <FormField id="duration-weeks" label="Duración en semanas" error={errors.durationWeeks}>
            <input id="duration-weeks" disabled={isLoading} aria-invalid={Boolean(errors.durationWeeks)} aria-describedby={errors.durationWeeks ? "duration-weeks-error" : undefined} type="number" inputMode="numeric" min="1" max="24" value={values.durationWeeks} onChange={(event) => onChange("durationWeeks", event.target.value)} />
          </FormField>
        </div>
        {requestError && <div role="alert" aria-live="assertive" className="rounded border border-[#f1b6a6] bg-[#fff0eb] p-4 text-sm text-[#923b27]"><p>{requestError}</p><button type="button" onClick={onRetry} disabled={isLoading} className="mt-3 font-bold underline underline-offset-4 disabled:opacity-50">Retry diagnostic</button></div>}
        {isLoading && <AIProcessingStatus operation="questions" />}
        <button disabled={isLoading} type="submit" className="mt-3 w-full rounded bg-[#1d2928] px-6 py-4 text-left text-sm font-bold text-white transition hover:bg-[#314443] disabled:cursor-wait disabled:opacity-70">
          {isLoading ? "Preparando tu diagnóstico…" : "Crear diagnóstico"}<span className="float-right text-lg">{isLoading ? "…" : "→"}</span>
        </button>
      </form>
    </div>
  </section>;
}
