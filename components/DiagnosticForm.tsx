import type { FormEvent } from "react";
import type { DiagnosticQuestion } from "@/lib/domain/learning";
import { AIProcessingStatus } from "./AIProcessingStatus";

type DiagnosticFormProps = {
  questions: DiagnosticQuestion[];
  answers: Record<string, string>;
  errors: Record<string, string | undefined>;
  onAnswerChange: (questionId: string, answer: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
  isLoading: boolean;
  requestError?: string;
  onRetry: () => void;
};

const questionTypeLabels: Record<DiagnosticQuestion["type"], string> = {
  conceptual: "CONCEPTO",
  scenario: "ESCENARIO",
  self_assessment: "AUTOEVALUACIÓN",
};

export function DiagnosticForm({ questions, answers, errors, onAnswerChange, onSubmit, onBack, isLoading, requestError, onRetry }: DiagnosticFormProps) {
  return <section id="journey-stage" tabIndex={-1} className="mx-auto max-w-3xl scroll-mt-4 px-5 pb-16 pt-7 outline-none sm:px-8">
    <button type="button" onClick={onBack} disabled={isLoading} className="mb-7 text-sm font-semibold text-[#667571] transition hover:text-[#1d2928] disabled:opacity-50">← Editar objetivo</button>
    <div className="rounded border border-[#dce0d3] bg-white p-6 shadow-[8px_8px_0_#eaebe2] sm:p-9">
      <p className="font-mono text-[11px] font-bold tracking-[.15em] text-[#dc6140]">STAGE 2 OF 5</p>
      <h1 className="mt-3 font-serif text-4xl font-bold tracking-[-.05em]">Completa el diagnóstico</h1>
      <p className="mt-2 max-w-2xl text-[#687571]">Responde con ejemplos concretos. No buscamos respuestas perfectas: necesitamos entender tu punto de partida.</p>
      <form noValidate onSubmit={onSubmit} className="mt-8 space-y-6">
        {questions.map((question, index) => <div key={question.id} className="rounded border border-[#e0e4da] bg-[#fbfcf7] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[10px] font-bold tracking-[.14em] text-[#7d8d26]">{questionTypeLabels[question.type]} · {String(index + 1).padStart(2, "0")}</p>
            {question.expectedCompetency && <span className="rounded-full bg-[#eff5d8] px-3 py-1 text-xs font-semibold text-[#607225]">{question.expectedCompetency}</span>}
          </div>
          <label htmlFor={`answer-${question.id}`} className="mt-3 block text-base font-bold">{question.question}</label>
          <textarea id={`answer-${question.id}`} disabled={isLoading} aria-invalid={Boolean(errors[question.id])} aria-describedby={errors[question.id] ? `answer-${question.id}-error` : undefined} maxLength={2000} className="mt-3 min-h-32" value={answers[question.id] ?? ""} onChange={(event) => onAnswerChange(question.id, event.target.value)} placeholder="Escribe tu respuesta aquí…" />
          {errors[question.id] && <p id={`answer-${question.id}-error`} role="alert" className="mt-1 text-xs font-medium text-[#c54d32]">{errors[question.id]}</p>}
        </div>)}
        {requestError && <div role="alert" aria-live="assertive" className="rounded border border-[#f1b6a6] bg-[#fff0eb] p-4 text-sm text-[#923b27]"><p>{requestError}</p><button type="button" onClick={onRetry} disabled={isLoading} className="mt-3 font-bold underline underline-offset-4 disabled:opacity-50">Retry route generation</button></div>}
        {isLoading && <AIProcessingStatus operation="route" />}
        <button disabled={isLoading} type="submit" className="w-full rounded bg-[#1d2928] px-6 py-4 text-left text-sm font-bold text-white transition hover:bg-[#314443] disabled:cursor-wait disabled:opacity-70">
          {isLoading ? "Analizando respuestas y diseñando la ruta…" : "Generar mi ruta por sprints"}<span className="float-right text-lg">{isLoading ? "…" : "→"}</span>
        </button>
      </form>
    </div>
  </section>;
}
