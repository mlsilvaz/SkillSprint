const stages = [
  "Define your goal",
  "Complete the diagnostic",
  "Review your sprint route",
  "Submit evidence",
  "Review evaluation and adaptation",
] as const;

export function JourneyProgress({ currentStage }: { currentStage: number }) {
  const nextStage = stages[currentStage];
  return <section aria-label="Learning journey progress" className="mx-auto max-w-6xl px-5 pt-2 sm:px-8">
    <ol className="grid gap-2 sm:grid-cols-5">
      {stages.map((stage, index) => {
        const number = index + 1;
        const isCurrent = number === currentStage;
        const isComplete = number < currentStage;
        return <li key={stage} aria-current={isCurrent ? "step" : undefined} className={`min-w-0 rounded border px-3 py-3 text-xs ${isCurrent ? "border-[#9ab63b] bg-[#eff5d8] font-bold text-[#34431a]" : isComplete ? "border-[#d8dfc1] bg-white text-[#52605d]" : "border-[#e1e4dc] bg-[#f7f8f2] text-[#78837f]"}`}>
          <span className="font-mono text-[10px] font-bold">{isComplete ? "✓" : number}</span>
          <span className="mt-1 block break-words leading-4">{stage}</span>
        </li>;
      })}
    </ol>
    <p className="mt-3 text-xs text-[#65736f]">{nextStage ? <>Next: <strong>{nextStage}</strong></> : "You are reviewing the result and the updated route."}</p>
  </section>;
}
