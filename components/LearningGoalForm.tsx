import type { FormEvent } from "react";
import type { DeclaredLevel, LearningPreference } from "@/lib/domain/learning";
import { FormField } from "./FormField";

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
  isLoading: boolean;
  requestError?: string;
  onRetry: () => void;
};

export function LearningGoalForm({ values, errors, onChange, onSubmit, onBack, isLoading, requestError, onRetry }: LearningGoalFormProps) {
  return <section className="mx-auto max-w-2xl px-5 pb-16 pt-7 sm:px-8">
    <button onClick={onBack} className="mb-7 text-sm font-semibold text-[#667571] transition hover:text-[#1d2928]">← Volver al inicio</button>
    <div className="rounded border border-[#dce0d3] bg-white p-6 shadow-[8px_8px_0_#eaebe2] sm:p-9">
      <p className="font-mono text-[11px] font-bold tracking-[.15em] text-[#dc6140]">PASO 1 DE 3</p>
      <h1 className="mt-3 font-serif text-4xl font-bold tracking-[-.05em]">Define tu objetivo</h1>
      <p className="mt-2 text-[#687571]">Cuéntanos qué quieres lograr y cuánto tiempo puedes dedicarle.</p>
      <form noValidate onSubmit={onSubmit} className="mt-8 space-y-5">
        <FormField label="Habilidad que quieres desarrollar" error={errors.skill}>
          <input disabled={isLoading} aria-invalid={Boolean(errors.skill)} maxLength={120} value={values.skill} onChange={(event) => onChange("skill", event.target.value)} placeholder="Ej. Kubernetes" />
        </FormField>
        <FormField label="Objetivo profesional" error={errors.professionalGoal}>
          <textarea disabled={isLoading} aria-invalid={Boolean(errors.professionalGoal)} maxLength={500} value={values.professionalGoal} onChange={(event) => onChange("professionalGoal", event.target.value)} placeholder="Ej. Prepararme para presentar el examen CKA" />
        </FormField>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Nivel declarado">
            <select disabled={isLoading} value={values.declaredLevel} onChange={(event) => onChange("declaredLevel", event.target.value)}>
              <option value="beginner">Principiante</option>
              <option value="intermediate">Intermedio</option>
              <option value="advanced">Avanzado</option>
            </select>
          </FormField>
          <FormField label="Preferencia de aprendizaje">
            <select disabled={isLoading} value={values.learningPreference} onChange={(event) => onChange("learningPreference", event.target.value)}>
              <option value="practice_first">Práctica primero</option>
              <option value="theory_first">Teoría primero</option>
              <option value="balanced">Equilibrado</option>
            </select>
          </FormField>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Horas disponibles por semana" error={errors.weeklyHours}>
            <input disabled={isLoading} aria-invalid={Boolean(errors.weeklyHours)} type="number" inputMode="numeric" min="1" max="40" value={values.weeklyHours} onChange={(event) => onChange("weeklyHours", event.target.value)} />
          </FormField>
          <FormField label="Duración en semanas" error={errors.durationWeeks}>
            <input disabled={isLoading} aria-invalid={Boolean(errors.durationWeeks)} type="number" inputMode="numeric" min="1" max="24" value={values.durationWeeks} onChange={(event) => onChange("durationWeeks", event.target.value)} />
          </FormField>
        </div>
        {requestError && <div role="alert" className="rounded border border-[#f1b6a6] bg-[#fff0eb] p-4 text-sm text-[#923b27]"><p>{requestError}</p><button type="button" onClick={onRetry} className="mt-3 font-bold underline underline-offset-4">Reintentar</button></div>}
        <button disabled={isLoading} type="submit" className="mt-3 w-full rounded bg-[#1d2928] px-6 py-4 text-left text-sm font-bold text-white transition hover:bg-[#314443] disabled:cursor-wait disabled:opacity-70">
          {isLoading ? "Preparando tu diagnóstico…" : "Crear diagnóstico"}<span className="float-right text-lg">{isLoading ? "…" : "→"}</span>
        </button>
      </form>
    </div>
  </section>;
}
