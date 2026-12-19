"use client";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { saveLog } from "@/app/actions";
import { FlagCard } from "@/components/FlagCard";
import { Icon } from "@/components/Icon";
import { Moon } from "@/components/Moon";
import { MetricPebble, METRIC_META } from "@/components/Pebble";
import { VoiceLog } from "@/components/VoiceLog";
import type { Heard } from "@/lib/voice";
import { respondTo, type Response } from "@/lib/empathy";
import { demoHere } from "@/lib/demo-state";
import { track } from "@/lib/analytics";
import { addDays, shortDate, today } from "@/lib/dates";
import { EXTRAS, EXTRA_LABELS, METRICS, RELIEFS, RELIEF_LABELS, SIGNS, SIGN_LABELS, type DailyLog, type Extra, type Metric, type Relief, type Sign } from "@/lib/types";

type Values = Partial<Record<Metric, number | null>>;

type SheetProps = { existing: DailyLog | null; recent: DailyLog[]; firstTime: boolean; logCount: number; doctorName: string | null; demo?: boolean; preselect?: Metric | null };

type TriggerProps = {
  existing: DailyLog | null; recent?: DailyLog[]; firstTime?: boolean; logCount?: number; doctorName?: string | null; demo?: boolean;
};

/** The log sheet's owner: renders the sheet in a portal on <body>, so no animated ancestor can trap it. */
export function useLogSheet(p: TriggerProps) {
  const [open, setOpen] = useState<false | { preselect: Metric | null }>(false);
  const sheet = (
    <AnimatePresence>
      {open && <LogSheet existing={p.existing} recent={p.recent ?? []} firstTime={!!p.firstTime} logCount={p.logCount ?? 0}
        doctorName={p.doctorName ?? null} demo={p.demo} preselect={open.preselect} onClose={() => setOpen(false)} />}
    </AnimatePresence>
  );
  return { openSheet: (preselect: Metric | null = null) => setOpen({ preselect }), sheet };
}

export function LogButton({ label, ...p }: TriggerProps & { label: string }) {
  const { openSheet, sheet } = useLogSheet(p);
  return (
    <>
      <button className="btn btn-primary w-full sm:w-auto" onClick={() => openSheet()}>{label}</button>
      {sheet}
    </>
  );
}

function LogSheet({ existing, recent, firstTime, logCount, doctorName, demo, preselect, onClose }: SheetProps & { onClose: () => void }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const t = today();
  const dates = useMemo(() => Array.from({ length: 31 }, (_, i) => addDays(t, -i)), [t]);
  const [date, setDate] = useState(t);
  const pick = (d: string) => (d === t ? existing : null) ?? recent.find((l) => l.log_date === d) ?? null;
  const fromLog = (l: DailyLog | null): Values => Object.fromEntries(METRICS.map((m) => [m, l?.[m] ?? null]));
  const [values, setValues] = useState<Values>(() => {
    const v = fromLog(pick(t));
    if (preselect && (v[preselect] === null || v[preselect] === undefined)) v[preselect] = 5;
    return v;
  });
  const [signs, setSigns] = useState<Sign[]>(pick(t)?.signs ?? []);
  const [note, setNote] = useState(pick(t)?.note ?? "");
  const [pads, setPads] = useState<number | null>(pick(t)?.pads ?? null);
  const [clots, setClots] = useState<boolean | null>(pick(t)?.clots ?? null);
  const [relief, setRelief] = useState<Relief | null>(pick(t)?.relief ?? null);
  const [extras, setExtras] = useState<Extra[]>(pick(t)?.extras ?? []);
  const [moreOpen, setMoreOpen] = useState((pick(t)?.extras ?? []).length > 0);
  const [error, setError] = useState<{ text: string; field?: string } | null>(null);
  const [saved, setSaved] = useState<{ response: Response; metric: Metric; milestone: string | null; soaking: boolean } | null>(null);
  const [intro, setIntro] = useState(firstTime);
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
    setPads(l?.pads ?? null); setClots(l?.clots ?? null); setRelief(l?.relief ?? null); setExtras(l?.extras ?? []); setMoreOpen((l?.extras ?? []).length > 0);
  }

  /** Voice or typed sentence: fill what was understood; she checks before saving. */
  /** Pebbles voice asks about, one at a time. One drops out once its value changes (answered, or set by her). */
  const [ask, setAsk] = useState<{ queue: Metric[]; base: Values }>({ queue: [], base: {} });
  const askQueue = ask.queue.filter((m) => values[m] === ask.base[m]);
  const asking = askQueue[0];
  const dropAsk = (m: Metric) => setAsk((a) => ({ ...a, queue: a.queue.filter((x) => x !== m) }));

  function fillFrom(h: Heard) {
    setError(null);
    setAsk({ queue: h.ask, base: { ...values, ...h.values } });
    setValues((v) => ({ ...v, ...h.values }));
    if (h.pads !== undefined) setPads(h.pads);
    if (h.clots !== undefined) setClots(h.clots);
    if (h.relief) setRelief(h.relief);
    if (h.extras.length) { setExtras((x) => [...new Set([...x, ...h.extras])]); setMoreOpen(true); }
    if (h.signs.length) setSigns((x) => [...new Set([...x, ...h.signs])]);
    if (h.note.length) setNote((n) => {
      const add = h.note.filter((w) => !n.toLowerCase().includes(w.toLowerCase())).map((w) => w[0].toUpperCase() + w.slice(1)).join(". ");
      return add ? (n.trim() ? `${n.trim().replace(/[.]$/, "")}. ${add}` : add).slice(0, 500) : n;
    });
  }

  const bleeding = typeof values.flow === "number" && values.flow > 0;
  const hurting = typeof values.pain === "number" && values.pain > 0;
  const chip = (on: boolean) => `min-h-11 px-4 rounded-full text-[15px] font-medium border transition-colors ${on ? "bg-accent text-white border-accent" : "bg-surface border-hairline hover:border-ink/30"}`;
  const hasPrevious = date !== t ? !!recent.find((l) => l.log_date === date) : !!existing;

  function submit() {
    setError(null);
    start(async () => {
      const res = demo ? { ok: true as const, error: undefined, field: undefined } : await saveLog({ log_date: date, values, signs, note, details: {
        pads: bleeding ? pads : null, clots: bleeding ? clots : null, relief: hurting ? relief : null, extras } });
      if (!res.ok) { setError({ text: res.error ?? "Something went wrong. Retry.", field: res.field }); return; }
      track("log_saved", { role: "patient" });
      if (!demo) router.refresh();
      if (signs.includes("unwell")) { setUrgent(true); return; }
      const count = hasPrevious ? logCount : logCount + 1;
      const milestone = !hasPrevious && count === 1 ? "First pebble" : !hasPrevious && count === 7 ? "A week of you" : null;
      if (milestone) track("milestone_earned", { role: "patient", count });
      const scored = METRICS.filter((m) => typeof values[m] === "number");
      const metric = scored.length ? scored.reduce((a, b) => ((values[b] ?? 0) > (values[a] ?? 0) ? b : a)) : "flow";
      setSaved({ response: respondTo(values, signs, date, doctorName), metric, milestone, soaking: signs.includes("soaking") });
    });
  }

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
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
          <div className="p-8 sm:p-10 grid place-items-center text-center gap-5" role="status">
            {saved.soaking ? (
              <>
                <p id="log-title" className="text-[22px] font-semibold">Saved for {date === t ? "today" : shortDate(date)}</p>
                <FlagCard flag={{ id: "s", level: "soon", date, title: "Soaking through a pad or tampon every hour", action: "Contact your doctor today." }} showDate={false} />
              </>
            ) : (
              <>
                <motion.div initial={reduce ? false : { scale: 0.5, opacity: 0, y: 12 }} animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 16 }}>
                  <Moon size={112} mood={saved.response?.mood ?? "calm"} />
                </motion.div>
                <motion.p id="log-title" className="text-[21px] sm:text-[23px] font-semibold max-w-sm text-balance"
                  initial={reduce ? false : { opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ delay: 0.25, duration: 0.5 }}>
                  {saved.response?.line ?? "Logged."}
                </motion.p>
              </>
            )}
            <motion.div className="flex flex-wrap justify-center gap-2" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
              <span className="inline-flex items-center gap-2 rounded-full bg-canvas px-4 py-2 text-[15px]">
                <motion.span initial={reduce ? false : { y: -26, rotate: -30 }} animate={{ y: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.65 }}>
                  <MetricPebble metric={saved.metric} size={22} />
                </motion.span>
                {hasPrevious ? "Your pebble for this day is updated" : "A pebble for your jar"}
              </span>
              {saved.milestone && (
                <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-4 py-2 text-[15px] font-medium">New stone: {saved.milestone}</span>
              )}
            </motion.div>
            <button className="btn btn-primary w-full sm:w-auto sm:min-w-40 mt-1" autoFocus onClick={() => {
              onClose();
              if (demo && date === t) {
                const enc = [...METRICS.filter((m) => typeof values[m] === "number").map((m) => `${m}-${values[m]}`), ...signs.map((s) => `sign-${s}`)].join("_");
                router.replace(demoHere({ log: enc }), { scroll: false });
              }
            }}>Done</button>
          </div>
        ) : intro ? (
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h2 id="log-title" className="text-[24px]">Meet your pebbles</h2>
              <button type="button" onClick={onClose} className="btn btn-quiet !min-h-11 !px-3" aria-label="Close"><Icon icon={Cancel01Icon} size={20} /></button>
            </div>
            <p className="text-whisper mt-1">Four small stones for how your body and mind feel. Tap only the ones that matter today.</p>
            <ul className="mt-6 space-y-3">
              {METRICS.map((m, i) => (
                <motion.li key={m} className="flex items-center gap-4 rounded-[20px] bg-canvas p-3.5"
                  initial={reduce ? false : { opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.08, type: "spring", stiffness: 260, damping: 24 }}>
                  <MetricPebble metric={m} size={44} />
                  <span><span className="block font-semibold">{METRIC_META[m].label}</span><span className="block text-[15px] text-whisper">0 is {METRIC_META[m].low.toLowerCase()}, 10 is {METRIC_META[m].high.toLowerCase()}</span></span>
                </motion.li>
              ))}
            </ul>
            <p className="text-[15px] text-whisper mt-5">There are no right answers, and skipping a day is fine.</p>
            <button className="btn btn-primary w-full mt-5" onClick={() => { setIntro(false); track("quest_step_done", { role: "patient" }); }} autoFocus>Let&apos;s begin</button>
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

            <VoiceLog onHeard={fillFrom} asking={asking} remaining={askQueue.length}
              onAnswer={(m, n) => { setValues((v) => ({ ...v, [m]: n })); dropAsk(m); }}
              onSkip={() => { if (asking) dropAsk(asking); }} />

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
                  const queued = askQueue.includes(m);
                  return (
                    <motion.button type="button" key={m} aria-pressed={on} aria-describedby={queued ? "voice-q" : undefined}
                      onClick={() => setValues((v) => ({ ...v, [m]: on ? null : 5 }))}
                      whileHover={reduce ? undefined : { y: -4 }} whileTap={reduce ? undefined : { scale: 0.9 }}
                      className={`relative flex flex-col items-center gap-2 rounded-[20px] py-3 transition-colors duration-200 ${on ? "bg-accent-soft ring-2 ring-accent" : "hover:bg-canvas"} ${asking === m ? "outline-2 outline-dashed outline-accent outline-offset-2" : ""}`}>
                      {queued && <span aria-hidden className={`absolute -top-1.5 -right-1 grid place-items-center size-6 rounded-full text-[13px] font-semibold ${asking === m ? "bg-accent text-white motion-safe:animate-pulse" : "bg-surface border border-hairline text-accent"}`}>?</span>}
                      <motion.span animate={on && !reduce ? { rotate: [0, -14, 10, -4, 0], scale: [1, 1.18, 0.96, 1.04, 1] } : { rotate: 0, scale: 1 }}
                        transition={{ duration: 0.55 }}>
                        <MetricPebble metric={m} size={48} />
                      </motion.span>
                      <span className="text-[14px] font-medium">{METRIC_META[m].label}</span>
                    </motion.button>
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

              <AnimatePresence initial={false}>
                {bleeding && (
                  <motion.div key="period" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="mt-3 rounded-[20px] bg-canvas p-4 space-y-4">
                      <div className="flex items-center gap-2"><MetricPebble metric="flow" size={22} /><p><span className="block font-medium">Period details</span><span className="block text-whisper text-[14px]">optional, helps your doctor</span></p></div>
                      <div className="flex items-center justify-between gap-3">
                        <span id="pads-l" className="min-w-0"><span className="block text-[15px]">Pad, tampon or cup changes</span><span className="block text-[13px] text-whisper">so far today</span></span>
                        <div role="group" aria-labelledby="pads-l" className="flex items-center gap-1.5 shrink-0">
                          <button type="button" aria-label="One fewer change" className="size-11 rounded-full bg-surface border border-hairline text-[20px] leading-none" onClick={() => setPads((v) => (v === null || v === 0 ? null : v - 1))}>−</button>
                          <output aria-live="polite" aria-label="Changes" className="w-9 text-center text-[20px] font-semibold tabular-nums">{pads ?? "–"}</output>
                          <button type="button" aria-label="One more change" className="size-11 rounded-full bg-surface border border-hairline text-[20px] leading-none" onClick={() => setPads((v) => Math.min(40, (v ?? 0) + 1))}>+</button>
                        </div>
                      </div>
                      <div>
                        <p id="clots-l" className="text-[15px]">Clots bigger than a ₹2 coin?</p>
                        <div role="group" aria-labelledby="clots-l" className="flex gap-2 mt-2">
                          {([[false, "No"], [true, "Yes"]] as const).map(([v, l]) => (
                            <button key={l} type="button" aria-pressed={clots === v} className={chip(clots === v)} onClick={() => setClots((c) => (c === v ? null : v))}>{l}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
                {hurting && (
                  <motion.div key="relief" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="mt-3 rounded-[20px] bg-canvas p-4">
                      <p id="relief-l" className="font-medium flex items-center gap-2"><MetricPebble metric="pain" size={22} />Pain relief today <span className="text-whisper font-normal text-[14px]">optional</span></p>
                      <div role="group" aria-labelledby="relief-l" className="flex flex-wrap gap-2 mt-3">
                        {RELIEFS.map((r) => <button key={r} type="button" aria-pressed={relief === r} className={chip(relief === r)} onClick={() => setRelief((v) => (v === r ? null : r))}>{RELIEF_LABELS[r]}</button>)}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-3">
                <button type="button" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)} className="pb-link font-medium min-h-11">
                  {moreOpen ? "Hide more signs" : `More signs${extras.length ? ` (${extras.length})` : ""}: acne, bloating, sleep…`}
                </button>
                <AnimatePresence initial={false}>
                  {moreOpen && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div role="group" aria-label="More signs" className="flex flex-wrap gap-2 pt-2 pb-1">
                        {EXTRAS.map((x) => {
                          const on = extras.includes(x);
                          return <button key={x} type="button" aria-pressed={on} className={chip(on)} onClick={() => setExtras((v) => (on ? v.filter((y) => y !== x) : [...v, x]))}>{EXTRA_LABELS[x]}</button>;
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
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
    </div>,
    document.body,
  );
}
