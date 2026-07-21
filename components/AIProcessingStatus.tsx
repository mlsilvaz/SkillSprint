"use client";

import { useEffect, useState } from "react";
import type { JourneyOperation } from "@/lib/client/journey";

const messages: Record<JourneyOperation, string[]> = {
  questions: ["Creating your diagnostic questions…"],
  route: [
    "Analyzing your answers…",
    "Identifying strengths and gaps…",
    "Designing your sprint route…",
    "Creating practical challenges…",
    "Validating the learning plan…",
  ],
  evidence: [
    "Reviewing your evidence…",
    "Applying the rubric…",
    "Identifying strengths and gaps…",
    "Preparing your next learning step…",
  ],
};

export function AIProcessingStatus({ operation }: { operation: JourneyOperation }) {
  const [messageIndex, setMessageIndex] = useState(0);
  const operationMessages = messages[operation];

  useEffect(() => {
    if (operationMessages.length === 1) return;
    const interval = window.setInterval(() => {
      setMessageIndex((current) => Math.min(current + 1, operationMessages.length - 1));
    }, 4_500);
    return () => window.clearInterval(interval);
  }, [operation, operationMessages.length]);

  return <div role="status" aria-live="polite" aria-atomic="true" className="rounded border border-[#cdd8a9] bg-[#f4f7e8] p-4">
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#9ab63b] border-t-transparent" />
      <p className="text-sm font-bold text-[#44524f]">{operationMessages[Math.min(messageIndex, operationMessages.length - 1)]}</p>
    </div>
    <p className="mt-2 pl-7 text-xs leading-5 text-[#687571]">SkillSprint is still working. This may take a few seconds.</p>
  </div>;
}
