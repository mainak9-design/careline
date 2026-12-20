export function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="pb-card p-5">
      <p className="text-[14px] text-whisper">{label}</p>
      <p className="text-[32px] font-semibold leading-tight tabular-nums mt-1">{value}</p>
      {sub && <p className="text-[13px] text-whisper mt-0.5">{sub}</p>}
    </div>
  );
}

/** A labelled bar for counts out of a total (stars, chips). */
export function Bar({ label, count, max }: { label: string; count: number; max: number }) {
  return (
    <div className="grid grid-cols-[minmax(0,11rem)_1fr_2.5rem] items-center gap-3 text-[15px]">
      <span className="truncate">{label}</span>
      <span className="h-2.5 rounded-full bg-canvas overflow-hidden"><span className="block h-full rounded-full bg-accent" style={{ width: `${max ? (count / max) * 100 : 0}%` }} /></span>
      <span className="tabular-nums text-right text-whisper">{count}</span>
    </div>
  );
}

/** The message an admin action leaves in ?ok= or ?error=. */
export function Flash({ ok, error }: { ok?: string | string[]; error?: string | string[] }) {
  const text = (v?: string | string[]) => (typeof v === "string" ? v.slice(0, 200) : null);
  if (text(error)) return <p role="alert" className="rounded-[20px] bg-urgent-soft p-4">{text(error)}</p>;
  if (text(ok)) return <p role="status" className="rounded-[20px] bg-accent-soft p-4">{text(ok)}</p>;
  return null;
}
