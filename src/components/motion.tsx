"use client";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Blur-in reveal, once, when the block enters the screen. Rests under reduced motion. */
export function Reveal({ children, delay = 0, className = "", as = "div" }: {
  children: React.ReactNode; delay?: number; className?: string; as?: "div" | "section" | "li";
}) {
  const reduce = useReducedMotion();
  const M = motion[as];
  if (reduce) return <M className={className}>{children}</M>;
  return (
    <M className={className}
      initial={{ opacity: 0, y: 16, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none", transform: "none" } }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: EASE, delay }}>
      {children}
    </M>
  );
}

/** Hero entrance on load. */
export function Enter({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className}
      initial={{ opacity: 0, y: 18, filter: "blur(12px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none", transform: "none" } }}
      transition={{ duration: 0.75, ease: EASE, delay }}>
      {children}
    </motion.div>
  );
}

/** Numbers count up once when seen; under reduced motion the final value shows at once. */
export function CountUp({ to, decimals = 0, className = "" }: { to: number; decimals?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const v = useMotionValue(reduce ? to : 0);
  const text = useTransform(v, (n) => n.toFixed(decimals));
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(v, to, { duration: 1.1, ease: EASE });
    return () => c.stop();
  }, [inView, reduce, to, v]);
  return <motion.span ref={ref} className={className}>{text}</motion.span>;
}

/** One hand-drawn underline per page. */
export function Scribble({ width = 240, className = "" }: { width?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 240 14" width={width} height={(width / 240) * 14} className={className} aria-hidden="true">
      <motion.path d="M3 9 C40 3 82 12 122 7 S198 4 237 8" stroke="var(--pb-scribble)" strokeWidth="3.2"
        fill="none" strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, delay: 0.6, ease: "easeInOut" }} />
    </svg>
  );
}

/** A gentle idle float for the hero pebble cluster and the companion. */
export function Float({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} animate={{ y: [0, -6, 0] }}
      transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut", delay }}>
      {children}
    </motion.div>
  );
}

/** Cycle ring that fills with a spring: day X of an estimated Y-day cycle. */
export function CycleRing({ day, length, size = 168, children }: { day: number | null; length: number; size?: number; children?: React.ReactNode }) {
  const reduce = useReducedMotion();
  const pct = day ? Math.min(day / length, 1) : 0;
  const r = 44;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--pb-hairline)" strokeWidth="7" />
        <motion.circle cx="50" cy="50" r={r} fill="none" stroke="var(--pb-accent)" strokeWidth="7" strokeLinecap="round"
          initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: pct }}
          transition={{ type: "spring", stiffness: 60, damping: 18, delay: 0.2 }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}
