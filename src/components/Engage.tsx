"use client";
import { JourneyWoman } from "@/components/PebbleWoman";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight01Icon, BubbleChatIcon, Cancel01Icon, FileDownloadIcon, Idea01Icon, Notification03Icon, SparklesIcon } from "@hugeicons/core-free-icons";
import { communityActivity, myReminder, removeReminder, saveReminder, testReminder } from "@/app/engage-actions";
import { track } from "@/lib/analytics";
import type { Insight } from "@/lib/insights";
import { METRIC_GUIDE } from "@/lib/metric-guide";
import { CLINICAL_REVIEW, reviewLabel } from "@/lib/review";
import type { Pattern } from "@/lib/patterns";
import { METRICS, type Metric } from "@/lib/types";
import { Icon } from "./Icon";
import { MetricPebble, METRIC_META } from "./Pebble";

const noop = () => () => {};

/* ---------------- daily insight ---------------- */

export function InsightCard({ insight }: { insight: Insight }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  return (
    <div className="pb-card p-5 sm:p-6 relative overflow-hidden">
      <div className="flex items-start gap-4">
        <motion.div animate={reduce ? undefined : { rotate: [0, -6, 6, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
          <MetricPebble metric={insight.metric} size={48} />
        </motion.div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-semibold text-accent inline-flex items-center gap-1"><Icon icon={Idea01Icon} size={15} />Today · {insight.kicker}</p>
          <h2 className="text-[20px] leading-snug mt-0.5">{insight.title}</h2>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <p className="text-[15px] mt-2">{insight.body}</p>
                <p className="text-[15px] mt-2 rounded-[14px] bg-canvas p-3">{insight.tip}</p>
                <p className="mt-2"><ReviewTag /></p>
              </motion.div>
            )}
          </AnimatePresence>
          <button onClick={() => { setOpen((o) => !o); if (!open) track("insight_seen"); }} aria-expanded={open} className="pb-link mt-2 font-medium min-h-10">
            {open ? "Show less" : "Read more"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** A small honest tag on health text: pending until a clinician has reviewed it. */
export function ReviewTag({ className = "" }: { className?: string }) {
  const done = !!CLINICAL_REVIEW.by;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${done ? "bg-[color-mix(in_srgb,var(--pb-energy)_12%,white)] text-energy" : "bg-soon-soft text-soon"} ${className}`}>
      <span className={`size-1.5 rounded-full ${done ? "bg-energy" : "bg-soon"}`} />{reviewLabel()}
    </span>
  );
}

/* ---------------- pattern reveals ---------------- */

export function PatternCards({ patterns, compact = false, doctor = false }: { patterns: Pattern[]; compact?: boolean; doctor?: boolean }) {
  const voiceNote = doctor ? "Spotted from her logs by fixed rules. Patient-reported, not a diagnosis." : "Spotted from your own logs. Worth mentioning to your doctor, not a diagnosis.";
  const reduce = useReducedMotion();
  useEffect(() => { if (patterns.length) track("pattern_seen", { count: patterns.length }); }, [patterns.length]);
  if (!patterns.length) return null;
  return (
    <div className={compact ? "space-y-3" : "pb-card p-5 sm:p-6"}>
      {!compact && <h2 className="text-[22px] inline-flex items-center gap-2"><Icon icon={SparklesIcon} size={20} />A pattern is showing</h2>}
      <ul className={compact ? "space-y-3" : "mt-3 space-y-3"}>
        {patterns.map((p, i) => (
          <motion.li key={p.id} className="flex items-start gap-3 rounded-[16px] bg-canvas p-4"
            initial={reduce ? false : { opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}>
            <MetricPebble metric={p.metric} size={30} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{p.title}</p><p className="text-[14px] text-whisper">{p.detail}</p>
              {!doctor && <PatternWhy pattern={p} />}
            </div>
          </motion.li>
        ))}
      </ul>
      {!compact && <p className="text-[13px] text-whisper mt-3">{voiceNote}</p>}
    </div>
  );
}

function PatternWhy({ pattern }: { pattern: Pattern }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <p className="text-[14px] mt-2 border-l-[3px] pl-3" style={{ borderColor: METRIC_META[pattern.metric].colour }}>{pattern.why}</p>
            <p className="mt-2"><ReviewTag /></p>
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="pb-link text-[14px] font-medium mt-1 min-h-10">
        {open ? "Hide" : "Why this can happen"}
      </button>
    </>
  );
}

/* ---------------- know your pebbles ---------------- */

export function PebbleGuide({ initial = "pain" }: { initial?: Metric }) {
  const [m, setM] = useState<Metric>(initial);
  const reduce = useReducedMotion();
  const g = METRIC_GUIDE[m];
  const meta = METRIC_META[m];
  return (
    <section aria-labelledby="guide-h" className="pb-card p-5 sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="guide-h" className="text-[22px]">Know your pebbles</h2>
          <p className="text-whisper text-[15px]">what each one tracks, why it changes, and when to see a doctor</p>
        </div>
        <JourneyWoman stage="young" size={54} hold={m} className="shrink-0 -mt-1" />
      </div>
      <div className="grid grid-cols-4 gap-2 mt-5" role="group" aria-label="Choose a pebble">
        {METRICS.map((k) => (
          <button key={k} onClick={() => setM(k)} aria-pressed={m === k}
            className={`flex flex-col items-center gap-1.5 rounded-[18px] py-2.5 transition-colors ${m === k ? "bg-accent-soft ring-2 ring-accent" : "hover:bg-canvas"}`}>
            <MetricPebble metric={k} size={38} />
            <span className="text-[13px] font-medium">{METRIC_META[k].label}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={m} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.22 }} className="mt-5">
          <p className="text-[16px]"><span className="font-semibold" style={{ color: meta.colour }}>{meta.label}</span> · {g.tracks}</p>
          <div className="grid lg:grid-cols-3 gap-3 mt-4">
            {([["Why it changes", g.why, "bg-canvas"], ["What may help", g.helps, "bg-canvas"], ["Talk to a doctor if", g.doctor, "bg-soon-soft"]] as const).map(([h, items, bg]) => (
              <div key={h} className={`rounded-[18px] p-4 ${bg}`}>
                <h3 className="text-[15px] font-semibold">{h}</h3>
                <ul className="mt-2 space-y-2 text-[14px]">
                  {items.map((t) => <li key={t} className="flex gap-2"><span className="mt-[7px] size-1.5 rounded-full shrink-0" style={{ background: meta.colour }} />{t}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-3"><ReviewTag /></div>
          <p className="text-[13px] text-whisper mt-2">
            General information, not a diagnosis. Sources:{" "}
            {g.sources.map((s, i) => <span key={s.url}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noopener noreferrer" className="pb-link inline-flex items-center min-h-11 -my-3">{s.name}</a></span>)}.
          </p>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

/* ---------------- community nudge (hook) ---------------- */

export function CommunityNudge({ base = "", demo = false }: { base?: string; demo?: boolean }) {
  const [n, setN] = useState<{ replies: number; reactions: number } | null>(demo ? { replies: 2, reactions: 5 } : null);
  useEffect(() => {
    if (demo) return;
    let since = new Date(Date.now() - 7 * 864e5).toISOString();
    try { since = localStorage.getItem("careline.community.seen") ?? since; } catch {}
    communityActivity(since).then((r) => {
      const d = r.data?.[0];
      if (r.ok && d) setN({ replies: Number(d.new_replies), reactions: Number(d.new_reactions) });
    });
  }, [demo]);
  if (!n || (n.replies === 0 && n.reactions === 0)) return null;
  const parts = [n.replies ? `${n.replies} new ${n.replies === 1 ? "reply" : "replies"}` : "", n.reactions ? `${n.reactions} ${n.reactions === 1 ? "person" : "people"} said “me too”` : ""].filter(Boolean);
  return (
    <Link href={`${base}/patient/community`} className="pb-card p-5 flex items-center gap-4">
      <span className="relative grid place-items-center size-12 shrink-0 rounded-[16px] bg-accent-soft text-accent">
        <Icon icon={BubbleChatIcon} size={24} />
        <span className="absolute -top-1 -right-1 size-3.5 rounded-full bg-accent ring-2 ring-surface" />
      </span>
      <div className="flex-1 min-w-0"><p className="font-semibold">On your post</p><p className="text-[15px] text-whisper">{parts.join(" · ")}</p></div>
      <Icon icon={ArrowRight01Icon} size={20} />
    </Link>
  );
}

/* ---------------- reminders (web push) ---------------- */

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
type Support = "ok" | "ios-browser" | "unsupported" | "dev" | "nokey";
const supportSnap = (): Support => {
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  if (ios && !standalone) return "ios-browser";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
  if (process.env.NODE_ENV !== "production") return "dev";
  if (!VAPID) return "nokey";
  return "ok";
};
const keyBytes = (b64: string) => {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

export function ReminderCard({ demo = false, dismissible = false }: { demo?: boolean; dismissible?: boolean }) {
  const support = useSyncExternalStore(noop, supportSnap, () => "unsupported" as Support);
  const dismissedAtLoad = useSyncExternalStore(noop, () => { try { return localStorage.getItem("careline.reminder.dismissed") === "1"; } catch { return false; } }, () => true);
  const [state, setState] = useState<{ on: boolean; slot: "morning" | "evening" } | null>(demo ? { on: false, slot: "evening" } : null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (demo) return;
    myReminder().then((r) => setState(r.data ? { on: true, slot: r.data.slot } : { on: false, slot: "evening" }));
  }, [demo]);

  if (dismissible && (dismissedAtLoad || hidden || state?.on)) return null;
  if (!state) return null;

  const turnOn = async (slot: "morning" | "evening") => {
    setMsg(null);
    if (demo) { setState({ on: true, slot }); track("reminder_on", { slot }); return; }
    if (support !== "ok") return;
    setBusy(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") { setMsg("Notifications are blocked. You can allow them in your browser settings."); return; }
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID) }));
      const r = await saveReminder(sub.toJSON() as never, slot);
      if (!r.ok) { setMsg(r.error ?? "Couldn't turn reminders on."); return; }
      setState({ on: true, slot }); track("reminder_on", { slot });
    } catch { setMsg("Couldn't turn reminders on in this browser."); } finally { setBusy(false); }
  };
  const turnOff = async () => {
    setMsg(null);
    if (!demo) {
      setBusy(true);
      try {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (sub) { await removeReminder(sub.endpoint); await sub.unsubscribe(); }
      } catch {} finally { setBusy(false); }
    }
    setState((s) => ({ on: false, slot: s?.slot ?? "evening" })); track("reminder_off");
  };
  const test = async () => { setMsg(null); const r = await testReminder(); setMsg(r.ok ? "Sent. It should arrive in a few seconds." : r.error ?? "Couldn't send."); };

  const why: Record<Exclude<Support, "ok">, string> = {
    "ios-browser": "On iPhone, add Careline to your Home Screen first (Share → Add to Home Screen), then turn reminders on from the app.",
    unsupported: "This browser doesn't support reminders. Try Chrome, Edge or the installed app.",
    dev: "Reminders work in the live app, not in local development.",
    nokey: "Reminders aren't set up on this server yet.",
  };
  const usable = demo || support === "ok";

  return (
    <div className="pb-card p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <span className="grid place-items-center size-12 shrink-0 rounded-[16px] bg-accent-soft text-accent"><Icon icon={Notification03Icon} size={24} /></span>
        <div className="flex-1 min-w-0">
          <p className="font-semibold">{state.on ? `Daily reminder on · ${state.slot === "morning" ? "9 am" : "8 pm"}` : "A gentle daily nudge"}</p>
          <p className="text-[15px] text-whisper mt-0.5">{state.on ? "We skip it on days you've already logged. It never shows health details." : "One reminder a day, only if you haven't logged yet. It never shows health details."}</p>
          {!usable && support === "ios-browser" && (
            <div className="mt-3 rounded-[16px] bg-canvas p-4">
              <p className="text-[14px] font-medium">On iPhone, reminders need Careline on your Home Screen:</p>
              <ol className="text-[14px] text-whisper mt-1.5 space-y-1 list-decimal pl-5">
                <li>In Safari, tap <span className="text-ink font-medium">Share</span> (the square with an arrow).</li>
                <li>Choose <span className="text-ink font-medium">Add to Home Screen</span>.</li>
                <li>Open Careline from your Home Screen and turn reminders on.</li>
              </ol>
            </div>
          )}
          {!usable && support !== "ios-browser" && <p className="text-[14px] mt-2">{why[support as Exclude<Support, "ok">]}</p>}
          {usable && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {state.on ? (
                <>
                  <button onClick={() => turnOn(state.slot === "morning" ? "evening" : "morning")} disabled={busy} className="btn btn-quiet !min-h-11">Switch to {state.slot === "morning" ? "8 pm" : "9 am"}</button>
                  {!demo && <button onClick={test} disabled={busy} className="btn btn-quiet !min-h-11">Send a test</button>}
                  <button onClick={turnOff} disabled={busy} className="btn btn-quiet !min-h-11">Turn off</button>
                </>
              ) : (
                <>
                  <button onClick={() => turnOn("evening")} disabled={busy} className="btn btn-primary !min-h-11">Remind me at 8 pm</button>
                  <button onClick={() => turnOn("morning")} disabled={busy} className="btn btn-quiet !min-h-11">9 am instead</button>
                </>
              )}
            </div>
          )}
          {msg && <p role="status" className="text-[14px] mt-2">{msg}</p>}
          {!state.on && (
            <p className="text-[14px] text-whisper mt-3">
              Or use your calendar, works on every phone:{" "}
              <a href="/api/reminder?slot=evening" download onClick={() => track("reminder_calendar", { slot: "evening" })} className="pb-link font-medium">8 pm</a>{" · "}
              <a href="/api/reminder?slot=morning" download onClick={() => track("reminder_calendar", { slot: "morning" })} className="pb-link font-medium">9 am</a>
            </p>
          )}
        </div>
        {dismissible && !state.on && (
          <button onClick={() => { try { localStorage.setItem("careline.reminder.dismissed", "1"); } catch {} setHidden(true); }} className="grid place-items-center size-10 -mt-1 -mr-1 rounded-full text-whisper hover:bg-canvas" aria-label="Not now"><Icon icon={Cancel01Icon} size={18} /></button>
        )}
      </div>
    </div>
  );
}

/* ---------------- PDF download ---------------- */

export function DownloadSummary({ href, label = "Download summary (PDF)", quiet = false }: { href: string; label?: string; quiet?: boolean }) {
  return (
    <a href={href} download onClick={() => track("pdf_downloaded")} className={`btn ${quiet ? "btn-quiet" : "btn-primary"}`}>
      <Icon icon={FileDownloadIcon} size={18} />{label}
    </a>
  );
}
