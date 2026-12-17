"use client";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { saveLog } from "@/app/actions";
import { FlagCard } from "@/components/FlagCard";
import { Icon } from "@/components/Icon";
import { MetricPebble, METRIC_META } from "@/components/Pebble";
import { track } from "@/lib/analytics";
import { addDays, shortDate, today } from "@/lib/dates";
import { METRICS, SIGNS, SIGN_LABELS, type DailyLog, type Metric, type Sign } from "@/lib/types";

type Values = Partial<Record<Metric, number | null>>;

export function LogButton({ existing, label, recent = [] }: { existing: DailyLog | null; label: string; recent?: DailyLog[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn btn-primary w-full sm:w-auto" onClick={() => setOpen(true)}>{label}</button>
      <AnimatePresence>{open && <LogSheet existing={existing} recent={recent} onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}

function LogSheet({ existing, recent, onClose }: { existing: DailyLog | null; recent: DailyLog[]; onClose: () => void }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const t = today();
  const dates = useMemo(() => Array.from({ length: 31 }, (_, i) => addDays(t, -i)), [t]);
  const [date, setDate] = useState(t);
  const pick = (d: string) => (d === t ? existing : null) ?? recent.find((l) => l.log_date === d) ?? null;
  const fromLog = (l: DailyLog | null): Values => Object.fromEntries(METRICS.map((m) => [m, l?.[m] ?? null]));
  const [values, setValues] = useState<Values>(fromLog(pick(t)));
  const [signs, setSigns] = useState<Sign[]>(pick(t)?.signs ?? []);
  const [note, setNote] = useState(pick(t)?.note ?? "");
  const [error, setError] = useState<{ text: string; field?: string } | null>(null);
  const [saved, setSaved] = useState(false);
  const [urgent, setUrgent] = useState(false);
  const [pending, start] = useTransition();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus(); };
  }, [onClose]);

  function changeDate(d: string) {
    const l = pick(d);
    setDate(d); setValues(fromLog(l)); setSigns(l?.signs ?? []); setNote(l?.note ?? ""); setError(null);
  }

  function submit() {
    setError(null);
    start(async () => {
      const res = await saveLog({ log_date: date, values, signs, note });
      if (!res.ok) { setError({ text: res.error ?? "Something went wrong. Retry.", field: res.field }); return; }
      track("log_saved", { role: "patient" });
      router.refresh();
      if (signs.includes("unwell")) { setUrgent(true); return; }
      setSaved(true);
      setTimeout(onClose, reduce ? 300 : 1100);
    });
  }

  const hasPrevious = date !== t ? !!recent.find((l) => l.log_date === date) : !!existing;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <motion.div className="absolute inset-0 bg-ink/30" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="log-title"
        className="relative w-full sm:max-w-xl max-h-[92dvh] overflow-y-auto bg-surface rounded-t-[28px] sm:rounded-[28px] shadow-2xl outline-none"
        initial={reduce ? { opacity: 0 } : { y: "100%" }} animate={reduce ? { opacity: 1 } : { y: 0 }} exit={reduce ? { opacity: 0 } : { y: "100%" }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}>
        {urgent ? (
          <div className="p-6 sm:p-8 space-y-5">
            <h2 id="log-title" className="text-[24px]">Saved. Please get help now.</h2>
            <FlagCard flag={{ id: "u", level: "urgent", date, title: "You said you feel very unwell", action: "Seek urgent care now. Call 112 or go to the nearest emergency department." }} showDate={false} />
            <button className="btn btn-quiet w-full" onClick={onClose}>Close</button>
          </div>
        ) : saved ? (
          <div className="p-10 grid place-items-center text-center gap-4" role="status">
            <motion.span initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 18 }}
              className="grid place-items-center size-20 rounded-full bg-energy text-white">
              <Icon icon={Tick02Icon} size={40} strokeWidth={2.4} />
            </motion.span>
            <p id="log-title" className="text-[22px] font-semibold">Logged for {date === t ? "today" : shortDate(date)}</p>
          </div>
        ) : (
          <form className="p-6 sm:p-8" noValidate onSubmit={(e) => { e.preventDefault(); submit(); }}>
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h2 id="log-title" className="text-[24px]">How do you feel?</h2>
                <p className="text-whisper text-[15px]">tap a pebble, then slide</p>
              </div>
              <button type="button" onClick={onClose} className="btn btn-quiet !min-h-11 !px-3" aria-label="Close"><Icon icon={Cancel01Icon} size={20} /></button>
            </div>

            <label htmlFor="log-date" className="field-label">Day</label>
            <select id="log-date" className="field mb-2" value={date} onChange={(e) => changeDate(e.target.value)} aria-invalid={error?.field === "log_date"}>
              {dates.map((d, i) => <option key={d} value={d}>{i === 0 ? "Today" : i === 1 ? "Yesterday" : shortDate(d)}</option>)}
            </select>
            {hasPrevious && <p className="field-hint mb-4">You already logged this day; saving updates it.</p>}

            <fieldset className="mt-5">
              <legend className="sr-only">Symptoms</legend>
              <div className="grid grid-cols-4 gap-2 mb-4">
                {METRICS.map((m) => {
                  const on = values[m] !== null && values[m] !== undefined;
                  return (
                    <button type="button" key={m} aria-pressed={on}
                      onClick={() => setValues((v) => ({ ...v, [m]: on ? null : 5 }))}
                      className={`flex flex-col items-center gap-2 rounded-[20px] py-3 transition-all duration-200 hover:-translate-y-0.5 ${on ? "bg-accent-soft ring-2 ring-accent" : "hover:bg-canvas"}`}>
                      <MetricPebble metric={m} size={48} />
                      <span className="text-[14px] font-medium">{METRIC_META[m].label}</span>
                    </button>
                  );
                })}
              </div>
              <AnimatePresence initial={false}>
                {METRICS.filter((m) => values[m] !== null && values[m] !== undefined).map((m) => (
                  <motion.div key={m} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="py-3">
                      <div className="flex justify-between items-baseline">
                        <label htmlFor={`r-${m}`} className="font-medium">{METRIC_META[m].label}</label>
                        <span className="text-[22px] font-semibold tabular-nums">{values[m]}<span className="text-[14px] text-whisper font-normal"> / 10</span></span>
                      </div>
                      <input id={`r-${m}`} type="range" min={0} max={10} step={1} className="pb-range" value={values[m] ?? 0}
                        onChange={(e) => setValues((v) => ({ ...v, [m]: Number(e.target.value) }))}
                        aria-valuetext={`${values[m]} out of 10`} />
                      <div className="flex justify-between text-[13px] text-whisper"><span>{METRIC_META[m].low}</span><span>{METRIC_META[m].high}</span></div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </fieldset>

            <fieldset className="mt-5 rounded-[20px] border border-hairline p-4">
              <legend className="px-1 font-medium">Anything worrying?</legend>
              <div className="space-y-3 mt-1">
                {SIGNS.map((s) => (
                  <label key={s} className="flex items-start gap-3 cursor-pointer min-h-11">
                    <input type="checkbox" className="mt-1 size-5 accent-[var(--pb-accent)]" checked={signs.includes(s)}
                      onChange={(e) => setSigns((v) => e.target.checked ? [...v, s] : v.filter((x) => x !== s))} />
                    <span className="text-[16px]">{SIGN_LABELS[s]}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label htmlFor="log-note" className="field-label mt-5">Note <span className="text-whisper font-normal">(optional)</span></label>
            <textarea id="log-note" className="field min-h-24" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} aria-describedby="note-count" />
            <p id="note-count" className="field-hint text-right">{note.length}/500</p>

            {error && <p role="alert" className="field-error">{error.text}</p>}
            <button className="btn btn-primary w-full mt-4" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
