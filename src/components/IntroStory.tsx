"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion, type TargetAndTransition } from "motion/react";
import { Cancel01Icon, CheckmarkCircle02Icon, PauseIcon, PlayIcon, Shield01Icon } from "@hugeicons/core-free-icons";
import { track } from "@/lib/analytics";
import { METRICS } from "@/lib/types";
import { Icon } from "./Icon";
import { Moon } from "./Moon";
import { MetricPebble, METRIC_META } from "./Pebble";

const SCENE_MS = 5000;
const KEY = "careline.intro.v1";
const EASE = [0.22, 1, 0.36, 1] as const;

const SCENES = [
  { title: "Hi. I'm your moon.", whisper: "I'll keep you company until your next doctor's visit." },
  { title: "Four pebbles for how you feel.", whisper: "Pain, flow, mood and energy. Tap only the ones that matter today." },
  { title: "Ten seconds a day.", whisper: "Each check-in drops a pebble in your jar. Miss a day and nothing breaks." },
  { title: "See what changed.", whisper: "Careline compares this cycle with the last, in plain numbers. It never diagnoses." },
  { title: "You decide who sees it.", whisper: "Share with your doctor when you choose. Pause or stop any time." },
];

/** The new-user intro: a 25-second story in five scenes. Autoplays, pauses, skips; static under reduced motion. */
export function IntroStory({ onClose }: { onClose: () => void }) {
  const reduce = useReducedMotion();
  const [scene, setScene] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const playing = !paused && !reduce;
  const last = scene === SCENES.length - 1;

  const el = useRef(0);
  const go = useCallback((n: number) => { el.current = 0; setElapsed(0); setScene(Math.max(0, Math.min(SCENES.length - 1, n))); }, []);
  const finish = useCallback((how: "completed" | "skipped") => {
    try { localStorage.setItem(KEY, "seen"); } catch {}
    track(how === "completed" ? "intro_completed" : "intro_skipped", { role: "patient", count: scene + 1 });
    onClose();
  }, [onClose, scene]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      el.current = Math.min(el.current + 100, SCENE_MS);
      if (el.current >= SCENE_MS && scene < SCENES.length - 1) { el.current = 0; setScene(scene + 1); }
      setElapsed(el.current);
    }, 100);
    return () => clearInterval(id);
  }, [playing, scene]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish("skipped");
      if (e.key === "ArrowRight") go(scene + 1);
      if (e.key === "ArrowLeft") go(scene - 1);
      if (e.key === " ") { e.preventDefault(); setPaused((p) => !p); }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [scene, go, finish]);

  return createPortal(
    <motion.div role="dialog" aria-modal="true" aria-label="Welcome to Careline" className="fixed inset-0 z-[70] text-white overflow-hidden select-none"
      style={{ background: "radial-gradient(120% 80% at 50% 0%, #4a2340 0%, #241321 55%, #160c15 100%)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Stars reduce={!!reduce} />

      <div className="relative z-10 mx-auto max-w-md h-full flex flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        {/* story progress */}
        <div className="flex gap-1.5" aria-hidden="true">
          {SCENES.map((_, i) => (
            <div key={i} className="h-1 flex-1 rounded-full bg-white/20 overflow-hidden">
              <div className="h-full bg-white rounded-full" style={{ width: i < scene ? "100%" : i > scene ? "0%" : reduce ? "100%" : `${(elapsed / SCENE_MS) * 100}%`, transition: "width 100ms linear" }} />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between mt-3">
          <p className="text-[14px] text-white/70 tabular-nums">{scene + 1} of {SCENES.length}</p>
          <div className="flex gap-1">
            {!reduce && (
              <button onClick={() => setPaused((p) => !p)} className="grid place-items-center size-11 rounded-full hover:bg-white/10 transition-colors" aria-label={paused ? "Play" : "Pause"}>
                <Icon icon={paused ? PlayIcon : PauseIcon} size={20} />
              </button>
            )}
            <button onClick={() => finish("skipped")} className="inline-flex items-center gap-1.5 min-h-11 px-3 rounded-full hover:bg-white/10 transition-colors text-[15px]">
              Skip<Icon icon={Cancel01Icon} size={18} />
            </button>
          </div>
        </div>

        {/* stage: tap left half to go back, right half to go on */}
        <div className="relative flex-1 grid place-items-center">
          <button className="absolute inset-y-0 left-0 w-1/3 z-10" aria-label="Previous scene" onClick={() => go(scene - 1)} tabIndex={-1} />
          <button className="absolute inset-y-0 right-0 w-1/3 z-10" aria-label="Next scene" onClick={() => go(scene + 1)} tabIndex={-1} />
          <AnimatePresence mode="wait">
            <motion.div key={scene} className="w-full grid place-items-center"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.04, filter: "blur(10px)" }}
              transition={{ duration: 0.5, ease: EASE }}>
              <Stage scene={scene} reduce={!!reduce} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* caption */}
        <div className="min-h-[8.5rem]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={scene} initial={{ opacity: 0, y: reduce ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, delay: reduce ? 0 : 0.15, ease: EASE }}>
              <h2 className="text-[30px] sm:text-[34px] leading-tight font-semibold text-balance">{SCENES[scene].title}</h2>
              <p className="text-[17px] text-white/75 mt-2 text-pretty">{SCENES[scene].whisper}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex gap-2 mt-4">
          {scene > 0 && <button onClick={() => go(scene - 1)} className="btn !bg-white/10 !text-white hover:!bg-white/15 flex-1">Back</button>}
          {last
            ? <button onClick={() => finish("completed")} className="btn !bg-white !text-[#241321] flex-[2]" autoFocus>Let&apos;s begin</button>
            : <button onClick={() => go(scene + 1)} className="btn !bg-white !text-[#241321] flex-[2]">Next</button>}
        </div>
      </div>
    </motion.div>,
    document.body,
  );
}

function Stars({ reduce }: { reduce: boolean }) {
  const stars = Array.from({ length: 28 }, (_, i) => ({ x: (i * 37) % 100, y: (i * 53) % 60, s: 1 + (i % 3), d: (i % 7) * 0.4 }));
  return (
    <div className="absolute inset-0" aria-hidden="true">
      {stars.map((s, i) => (
        <motion.span key={i} className="absolute rounded-full bg-white" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s }}
          animate={reduce ? { opacity: 0.5 } : { opacity: [0.15, 0.9, 0.15] }} transition={{ duration: 3, repeat: Infinity, delay: s.d }} />
      ))}
    </div>
  );
}

const spring = { type: "spring", stiffness: 260, damping: 16 } as const;

function Stage({ scene, reduce }: { scene: number; reduce: boolean }) {
  const r = (v: TargetAndTransition): TargetAndTransition | false => (reduce ? false : v);
  if (scene === 0)
    return (
      <motion.div initial={r({ y: 160, opacity: 0 })} animate={{ y: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 70, damping: 14 }}
        className="relative">
        <div className="absolute inset-0 rounded-full blur-3xl bg-[#f1dcc0]/30 scale-150" />
        <motion.div animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}>
          <Moon size={180} mood="glad" />
        </motion.div>
      </motion.div>
    );
  if (scene === 1)
    return (
      <div className="grid grid-cols-2 gap-x-10 gap-y-8">
        {METRICS.map((m, i) => (
          <motion.div key={m} className="flex flex-col items-center gap-2" initial={r({ y: -220, rotate: -40, opacity: 0 })} animate={{ y: 0, rotate: 0, opacity: 1 }}
            transition={{ ...spring, delay: 0.2 + i * 0.35 }}>
            <MetricPebble metric={m} size={84} />
            <span className="text-[16px] font-medium">{METRIC_META[m].label}</span>
          </motion.div>
        ))}
      </div>
    );
  if (scene === 2)
    return (
      <div className="w-full max-w-xs">
        <div className="rounded-[24px] bg-white/10 border border-white/15 p-5 backdrop-blur">
          <div className="flex items-center gap-3"><MetricPebble metric="pain" size={40} /><span className="font-medium">Pain</span>
            <motion.span className="ml-auto text-[22px] font-semibold tabular-nums" initial={r({ opacity: 0 })} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>6 / 10</motion.span></div>
          <div className="h-2.5 rounded-full bg-white/15 mt-4 overflow-hidden">
            <motion.div className="h-full rounded-full bg-[#f1dcc0]" initial={r({ width: "0%" })} animate={{ width: "60%" }} transition={{ duration: 1.1, ease: EASE, delay: 0.3 }} />
          </div>
        </div>
        <div className="relative mt-10 mx-auto w-28 h-32">
          <motion.div className="absolute left-1/2 -translate-x-1/2 z-10" initial={r({ y: -150, x: 40, rotate: -60, opacity: 0 })}
            animate={{ y: 62, x: 0, rotate: 0, opacity: 1 }} transition={{ ...spring, delay: 2 }}>
            <MetricPebble metric="pain" size={30} />
          </motion.div>
          <div className="absolute inset-x-0 bottom-0 h-24 rounded-b-[26px] rounded-t-[10px] border-[3px] border-white/40 bg-white/5" />
          <div className="absolute -top-0 left-2 right-2 h-5 rounded-md bg-[var(--pb-accent)]" />
          <div className="absolute bottom-2 left-3 right-3 flex flex-wrap-reverse gap-1 justify-center">
            {["flow", "mood", "energy", "mood", "pain", "energy"].map((m, i) => <span key={i} className="size-4 rounded-full" style={{ background: `var(--pb-${m})` }} />)}
          </div>
        </div>
      </div>
    );
  if (scene === 3)
    return (
      <div className="grid gap-3 w-full max-w-xs">
        {([["pain", 6.6, 5.2], ["mood", 5.5, 6.3]] as const).map(([m, from, to], i) => (
          <motion.div key={m} className="rounded-[24px] bg-white/10 border border-white/15 p-5 flex items-center gap-4"
            initial={r({ x: i ? 80 : -80, opacity: 0 })} animate={{ x: 0, opacity: 1 }} transition={{ ...spring, delay: 0.2 + i * 0.25 }}>
            <MetricPebble metric={m} size={48} />
            <div>
              <p className="text-[14px] text-white/70">{METRIC_META[m].label}, this cycle</p>
              <p className="text-[30px] font-semibold tabular-nums leading-tight"><Ticker from={from} to={to} reduce={reduce} /><span className="text-[15px] font-normal text-white/70"> / 10</span></p>
              <p className="text-[14px] text-white/80">{to < from ? `${(from - to).toFixed(1)} lower than last cycle` : `${(to - from).toFixed(1)} higher than last cycle`}</p>
            </div>
          </motion.div>
        ))}
      </div>
    );
  return (
    <div className="grid place-items-center gap-6">
      <motion.span className="grid place-items-center size-28 rounded-[34px] bg-white/10 border border-white/15" initial={r({ scale: 0.3, rotate: -20, opacity: 0 })}
        animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={spring}>
        <Icon icon={Shield01Icon} size={56} strokeWidth={1.6} />
      </motion.span>
      <motion.span className="inline-flex items-center gap-2 rounded-full bg-white text-[#241321] px-5 py-2.5 font-medium"
        initial={r({ y: 30, opacity: 0 })} animate={{ y: 0, opacity: 1 }} transition={{ ...spring, delay: 0.9 }}>
        <span className="text-[var(--pb-energy)]"><Icon icon={CheckmarkCircle02Icon} size={20} /></span>Dr Iyer reviewed your log
      </motion.span>
    </div>
  );
}

function Ticker({ from, to, reduce }: { from: number; to: number; reduce: boolean }) {
  const [v, setV] = useState(reduce ? to : from);
  useEffect(() => {
    if (reduce) return;
    const start = performance.now() + 700;
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(Math.max((now - start) / 1400, 0), 1);
      setV(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [from, to, reduce]);
  return <>{v.toFixed(1)}</>;
}

/* ---- when to show it ---- */
const subscribe = (cb: () => void) => { window.addEventListener("storage", cb); return () => window.removeEventListener("storage", cb); };
const seenNow = () => { try { return localStorage.getItem(KEY) === "seen"; } catch { return true; } };

/** Shows the intro once to a brand-new patient (or always with ?intro=1 in previews). */
export function IntroGate({ isNew, force = false }: { isNew: boolean; force?: boolean }) {
  const seen = useSyncExternalStore(subscribe, seenNow, () => true);
  const inBrowser = useSyncExternalStore(subscribe, () => true, () => false); // never render the portal on the server
  const [closed, setClosed] = useState(false);
  const show = inBrowser && !closed && (force || (isNew && !seen));
  return <AnimatePresence>{show && <IntroStory onClose={() => setClosed(true)} />}</AnimatePresence>;
}

/** "Watch the intro again" for settings. */
export function ReplayIntro() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn btn-quiet" onClick={() => setOpen(true)}><Icon icon={PlayIcon} size={18} />Watch the intro again</button>
      <AnimatePresence>{open && <IntroStory onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}
