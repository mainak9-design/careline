"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Cancel01Icon, PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { track } from "@/lib/analytics";
import type { Short, Visual } from "@/lib/learn";
import { METRICS } from "@/lib/types";
import { Icon } from "./Icon";
import { Moon } from "./Moon";
import { MetricPebble } from "./Pebble";

const SCENE_MS = 6000;
const EASE = [0.22, 1, 0.36, 1] as const;

/** A short animated explainer, story-style: autoplays, pauses, taps forward and back; still under reduced motion. */
export function ShortPlayer({ short, onClose }: { short: Short; onClose: () => void }) {
  const reduce = useReducedMotion();
  const [scene, setScene] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = short.scenes.length;
  const last = scene === n - 1;
  const playing = !paused && !reduce;
  const el = useRef(0);

  const go = useCallback((i: number) => { el.current = 0; setElapsed(0); setScene(Math.max(0, Math.min(n - 1, i))); }, [n]);
  const close = useCallback((done: boolean) => {
    track(done ? "short_completed" : "short_closed", { short: short.id, count: scene + 1 });
    onClose();
  }, [onClose, scene, short.id]);

  useEffect(() => { track("short_started", { short: short.id }); }, [short.id]);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      el.current = Math.min(el.current + 100, SCENE_MS);
      if (el.current >= SCENE_MS && scene < n - 1) { el.current = 0; setScene(scene + 1); }
      setElapsed(el.current);
    }, 100);
    return () => clearInterval(id);
  }, [playing, scene, n]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(false);
      if (e.key === "ArrowRight") go(scene + 1);
      if (e.key === "ArrowLeft") go(scene - 1);
      if (e.key === " ") { e.preventDefault(); setPaused((p) => !p); }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [scene, go, close]);

  const s = short.scenes[scene];
  const calm = s.visual === "calm";

  return createPortal(
    <motion.div role="dialog" aria-modal="true" aria-label={short.title} className="fixed inset-0 z-[70] text-white overflow-hidden select-none"
      style={{ background: "radial-gradient(120% 80% at 50% 0%, #4a2340 0%, #241321 55%, #160c15 100%)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="relative z-10 mx-auto max-w-md h-full flex flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="flex gap-1.5" aria-hidden="true">
          {short.scenes.map((_, i) => (
            <div key={i} className="h-1 flex-1 rounded-full bg-white/20 overflow-hidden">
              <div className="h-full bg-white rounded-full" style={{ width: i < scene ? "100%" : i > scene ? "0%" : reduce ? "100%" : `${(elapsed / SCENE_MS) * 100}%`, transition: "width 100ms linear" }} />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between mt-3 gap-2">
          <p className="text-[14px] text-white/75 truncate">{short.title}</p>
          <div className="flex gap-1 shrink-0">
            {!reduce && (
              <button onClick={() => setPaused((p) => !p)} className="grid place-items-center size-11 rounded-full hover:bg-white/10 transition-colors" aria-label={paused ? "Play" : "Pause"}>
                <Icon icon={paused ? PlayIcon : PauseIcon} size={20} />
              </button>
            )}
            <button onClick={() => close(false)} className="grid place-items-center size-11 rounded-full hover:bg-white/10 transition-colors" aria-label="Close">
              <Icon icon={Cancel01Icon} size={20} />
            </button>
          </div>
        </div>

        <div className="relative flex-1 grid place-items-center">
          <button className="absolute inset-y-0 left-0 w-1/3 z-10" aria-label="Previous" onClick={() => go(scene - 1)} tabIndex={-1} />
          <button className="absolute inset-y-0 right-0 w-1/3 z-10" aria-label="Next" onClick={() => go(scene + 1)} tabIndex={-1} />
          <AnimatePresence mode="wait">
            <motion.div key={scene} className="w-full grid place-items-center"
              initial={reduce || calm ? { opacity: 0 } : { opacity: 0, scale: 0.94, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: EASE }}>
              <Art visual={s.visual} reduce={!!reduce} />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="min-h-[10rem]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={scene} initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, delay: reduce ? 0 : 0.12, ease: EASE }}>
              <h2 className="text-[27px] sm:text-[30px] leading-tight font-semibold text-balance">{s.title}</h2>
              <p className="text-[17px] text-white/80 mt-2 text-pretty">{s.whisper}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <p className="text-[12px] text-white/55 mt-1">{short.reviewed ? "General information, not medical advice." : "General information, not medical advice · clinician review pending."}</p>
        <div className="flex gap-2 mt-3">
          {scene > 0 && <button onClick={() => go(scene - 1)} className="btn !bg-white/10 !text-white hover:!bg-white/15 flex-1">Back</button>}
          {last
            ? <button onClick={() => close(true)} className="btn !bg-white !text-[#241321] flex-[2]" autoFocus>Done</button>
            : <button onClick={() => go(scene + 1)} className="btn !bg-white !text-[#241321] flex-[2]">Next</button>}
        </div>
      </div>
    </motion.div>,
    document.body,
  );
}

const loop = (reduce: boolean, v: Record<string, number[]>, duration = 3) =>
  reduce ? {} : { animate: v, transition: { duration, repeat: Infinity, ease: "easeInOut" as const } };

/** One small illustration per scene, built from the Pebble kit. */
function Art({ visual, reduce }: { visual: Visual; reduce: boolean }) {
  const size = 220;
  switch (visual) {
    case "moon":
      return <motion.div {...loop(reduce, { y: [0, -10, 0] })}><Moon size={150} mood="calm" /></motion.div>;
    case "cycle": {
      const r = 86;
      return (
        <svg width={size} height={size} viewBox="0 0 220 220" aria-hidden="true">
          <circle cx="110" cy="110" r={r} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="14" />
          <motion.circle cx="110" cy="110" r={r} fill="none" stroke="#D9707F" strokeWidth="14" strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * r}`} transform="rotate(-90 110 110)"
            initial={{ strokeDashoffset: 2 * Math.PI * r }} animate={{ strokeDashoffset: 2 * Math.PI * r * 0.82 }} transition={{ duration: reduce ? 0 : 1.2, ease: EASE }} />
          <motion.g style={{ originX: "110px", originY: "110px" }} animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 9, repeat: Infinity, ease: "linear" }}>
            <circle cx="110" cy={110 - r} r="11" fill="#fff" />
          </motion.g>
          <text x="110" y="104" textAnchor="middle" fill="#fff" fontSize="34" fontWeight="600">21–35</text>
          <text x="110" y="130" textAnchor="middle" fill="rgba(255,255,255,.7)" fontSize="15">days</text>
        </svg>
      );
    }
    case "drops":
      return (
        <div className="flex gap-3 items-end h-40" aria-hidden="true">
          {[1, 0.85, 0.65, 0.45, 0.3, 0.2, 0.12].map((h, i) => (
            <motion.div key={i} className="w-7 rounded-full" style={{ background: "linear-gradient(#D9707F,#9B2D3F)", opacity: 0.35 + h * 0.65 }}
              initial={reduce ? false : { height: 0 }} animate={{ height: 24 + h * 120 }} transition={{ delay: reduce ? 0 : i * 0.12, type: "spring", stiffness: 120, damping: 14 }} />
          ))}
        </div>
      );
    case "ovaries":
      return (
        <div className="flex gap-10" aria-hidden="true">
          {[0, 1].map((o) => (
            <div key={o} className="relative w-28 h-20 rounded-[50%] bg-white/12 border border-white/25">
              {Array.from({ length: 7 }, (_, i) => (
                <motion.span key={i} className="absolute rounded-full bg-[#E39A7F]" style={{ width: 12, height: 12, left: `${14 + ((i * 29) % 72)}%`, top: `${18 + ((i * 41) % 60)}%`, translate: "-50% -50%" }}
                  {...loop(reduce, { scale: [0.8, 1.15, 0.8], opacity: [0.6, 1, 0.6] }, 2.4 + i * 0.2)} />
              ))}
            </div>
          ))}
        </div>
      );
    case "wave":
      return (
        <svg width={260} height={140} viewBox="0 0 260 140" aria-hidden="true">
          {[["#7C97CF", "M0 100 C 40 20, 80 20, 130 70 S 220 130, 260 40"], ["#E39A7F", "M0 70 C 50 110, 90 110, 130 60 S 210 10, 260 90"]].map(([c, d], i) => (
            <motion.path key={i} d={d} fill="none" stroke={c} strokeWidth="6" strokeLinecap="round"
              initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: i * 0.3, ease: EASE }} />
          ))}
        </svg>
      );
    case "years":
      return (
        <div className="flex items-center gap-2" aria-hidden="true">
          {["Teens", "20s", "30s", "40s", "50s"].map((t, i) => (
            <motion.div key={t} className="flex flex-col items-center gap-2" initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.18 }}>
              <div className="rounded-full bg-white/85" style={{ width: 18 + i * 7, height: 18 + i * 7, opacity: 1 - i * 0.12 }} />
              <span className="text-[13px] text-white/75">{t}</span>
            </motion.div>
          ))}
        </div>
      );
    case "pebbles":
      return (
        <div className="grid grid-cols-2 gap-5" aria-hidden="true">
          {METRICS.map((m, i) => (
            <motion.div key={m} initial={reduce ? false : { y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.15, type: "spring", stiffness: 260, damping: 14 }}>
              <motion.div {...loop(reduce, { rotate: [0, -4, 4, 0] }, 3 + i * 0.4)}><MetricPebble metric={m} size={80} /></motion.div>
            </motion.div>
          ))}
        </div>
      );
    case "jar":
      return (
        <div className="relative w-36 h-44 rounded-b-[40px] rounded-t-[18px] border-[3px] border-white/40 overflow-hidden" aria-hidden="true">
          <div className="absolute inset-x-2 bottom-2 flex flex-wrap-reverse gap-1.5 justify-center">
            {Array.from({ length: 12 }, (_, i) => (
              <motion.div key={i} initial={reduce ? false : { y: -180, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.12, type: "spring", stiffness: 220, damping: 15 }}>
                <MetricPebble metric={METRICS[i % 4]} size={34} />
              </motion.div>
            ))}
          </div>
        </div>
      );
    case "share":
      return (
        <div className="flex items-center gap-4" aria-hidden="true">
          <div className="w-24 h-40 rounded-[22px] bg-white/90 grid place-items-center"><MetricPebble metric="pain" size={44} /></div>
          <motion.div className="h-1 w-14 rounded-full bg-white/70" initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} style={{ originX: 0 }} transition={{ duration: 0.8, delay: 0.3 }} />
          <motion.div className="w-28 h-36 rounded-[16px] bg-white text-[#241321] p-3 text-left text-[11px] leading-snug" initial={reduce ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 }}>
            <p className="font-semibold text-[13px]">Summary</p>
            <div className="mt-2 flex gap-1">{METRICS.map((m) => <MetricPebble key={m} metric={m} size={18} />)}</div>
            <div className="mt-2 space-y-1">{[80, 60, 70].map((w) => <div key={w} className="h-1.5 rounded bg-[#E8E4DF]" style={{ width: `${w}%` }} />)}</div>
          </motion.div>
        </div>
      );
    case "calm":
      // Health guidance: no playful motion.
      return (
        <div className="rounded-[24px] bg-white/10 border border-white/20 px-6 py-5 max-w-xs text-center" aria-hidden="true">
          <p className="text-[15px] text-white/85">If you ever feel very unwell, faint, or are soaking through pads hourly, call <span className="font-semibold">112</span>.</p>
        </div>
      );
  }
}
