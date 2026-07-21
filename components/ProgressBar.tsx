export function ProgressBar({ current, total }: { current: number; total: number }) {
  const percentage = Math.round((current / total) * 100);
  return <div className="my-8 rounded bg-[#eff1e8] p-5"><div className="mb-3 flex justify-between text-sm font-bold"><span>Your progress</span><span>{current} of {total} days</span></div><div className="h-2 overflow-hidden rounded bg-[#d8ddd2]"><div className="h-full rounded bg-[#ef714f]" style={{ width: `${percentage}%` }} /></div></div>;
}
