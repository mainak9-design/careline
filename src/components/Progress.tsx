"use client";
import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { CheckmarkCircle02Icon, CircleIcon } from "@hugeicons/core-free-icons";
import type { Milestone, ReadyItem } from "@/lib/progress";
import type { Metric } from "@/lib/types";
import { Icon } from "./Icon";
import { PebbleShape } from "./Pebble";
import { CountUp } from "./motion";

const COLOUR: Record<Metric, string> = { pain: "var(--pb-pain)", flow: "var(--pb-flow)", mood: "var(--pb-mood)", energy: "var(--pb-energy)" };

/** Rows of pebbles packed from the bottom of the jar: 6, then 5 offset, and so on. */
function slots(n: number) {
  const out: { x: number; y: number; r: number }[] = [];
  let row = 0;
  while (out.length < n) {
    const across = row % 2 === 0 ? 6 : 5;
    const x0 = row % 2 === 0 ? 46 : 57;
    for (let c = 0; c < across && out.length < n; c++) {
      const i = out.length;
      out.push({ x: x0 + c * 22, y: 218 - row * 15, r: ((i * 37) % 30) - 15 });
    }
    row++;
  }
  return out;
}

/** The pebble jar: one pebble per day she logged this cycle. Missing days leave no hole and nothing to lose. */
export function PebbleJar({ pebbles, cycleLabel }: { pebbles: { date: string; metric: Metric }[]; cycleLabel: string }) {
  const reduce = useReducedMotion();
  const jarRef = useRef<SVGSVGElement>(null);
  const inView = useInView(jarRef, { once: true, amount: 0.4 }); // the jar, not each pebble, decides when they fall
  const shown = pebbles.slice(-55);
  const pos = slots(shown.length);
  return (
    <div className="pb-card p-6 sm:p-8 h-full flex flex-col">
      <h2 className="text-[22px]">Your pebble jar</h2>
      <p className="text-whisper text-[15px]">one pebble for each day you checked in · {cycleLabel.toLowerCase()}</p>
      <div className="flex items-end gap-6 mt-4 flex-1">
        <svg ref={jarRef} viewBox="0 0 200 250" className="w-[150px] sm:w-[170px] shrink-0" role="img" aria-label={`${shown.length} pebbles in your jar`}>
          <defs>
            <clipPath id="jar-inside"><path d="M38 70 Q30 78 30 96 L30 222 Q30 238 46 238 L154 238 Q170 238 170 222 L170 96 Q170 78 162 70 Z" /></clipPath>
          </defs>
          <g clipPath="url(#jar-inside)">
            {shown.map((p, i) => (
              <motion.g key={p.date}
                initial={reduce ? false : { y: -230, opacity: 0 }}
                animate={reduce || inView ? { y: 0, opacity: 1 } : { y: -230, opacity: 0 }}
                transition={{ type: "spring", stiffness: 210, damping: 17, delay: reduce ? 0 : 0.15 + i * 0.045 }}>
                <g transform={`translate(${pos[i].x} ${pos[i].y}) rotate(${pos[i].r})`}>
                  <ellipse rx="10.5" ry="7.5" fill={COLOUR[p.metric]} />
                  <ellipse rx="4" ry="2.2" cx="-3" cy="-3" fill="#fff" opacity=".35" />
                </g>
              </motion.g>
            ))}
          </g>
          {/* glass */}
          <path d="M38 70 Q30 78 30 96 L30 222 Q30 238 46 238 L154 238 Q170 238 170 222 L170 96 Q170 78 162 70 Z" fill="#fff" fillOpacity=".18" stroke="var(--pb-hairline-strong, #d9d3cc)" strokeWidth="3" />
          <path d="M44 100 L44 200" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".7" />
          {/* lid */}
          <rect x="40" y="48" width="120" height="22" rx="8" fill="var(--pb-accent)" />
          <rect x="48" y="53" width="40" height="5" rx="2.5" fill="#fff" opacity=".25" />
        </svg>
        <div className="pb-2">
          <p className="text-[48px] font-semibold leading-none tabular-nums"><CountUp to={shown.length} /></p>
          <p className="text-whisper mt-1">{shown.length === 1 ? "pebble" : "pebbles"}</p>
          <p className="text-[14px] text-whisper mt-4 max-w-[16rem]">Missed a day? Nothing breaks. Your jar only ever fills.</p>
        </div>
      </div>
    </div>
  );
}

/** Ready for your visit: progress toward a summary that's worth your doctor's time. */
export function ReadyMeter({ percent, items, doctor }: { percent: number; items: ReadyItem[]; doctor: string | null }) {
  const reduce = useReducedMotion();
  return (
    <div className="pb-card p-6 sm:p-8 h-full">
      <h2 className="text-[22px]">Ready for your visit</h2>
      <p className="text-whisper text-[15px]">{doctor ? `how complete your story is for Dr ${doctor}` : "how complete your story is for any doctor"}</p>
      <p className="text-[48px] font-semibold leading-none tabular-nums mt-5"><CountUp to={percent} /><span className="text-[22px]">%</span></p>
      <div className="h-3 rounded-full bg-canvas mt-4 overflow-hidden" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Ready for your visit">
        <motion.div className="h-full rounded-full bg-accent" initial={reduce ? false : { width: 0 }} whileInView={{ width: `${percent}%` }}
          viewport={{ once: true }} transition={{ type: "spring", stiffness: 60, damping: 18, delay: 0.2 }} style={reduce ? { width: `${percent}%` } : undefined} />
      </div>
      <ul className="mt-5 space-y-2.5">
        {items.map((i) => (
          <li key={i.id} className="flex items-start gap-2.5 text-[15px]">
            <span className={i.done ? "text-energy" : "text-whisper/70"}><Icon icon={i.done ? CheckmarkCircle02Icon : CircleIcon} size={20} /></span>
            <span className={i.done ? "" : "text-whisper"}>{i.label}<span className="sr-only">{i.done ? ", done" : ", not yet"}</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Gentle milestones: smooth stones for showing up. No confetti, no ranks, nothing to lose. */
export function Milestones({ list }: { list: Milestone[] }) {
  const reduce = useReducedMotion();
  const earned = list.filter((m) => m.earned).length;
  return (
    <section aria-labelledby="stones-h" className="pb-card p-6 sm:p-8">
      <h2 id="stones-h" className="text-[22px]">Stones you&apos;ve gathered</h2>
      <p className="text-whisper text-[15px]">{earned} of {list.length} · for showing up for yourself, never for how you felt</p>
      <ul className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-6">
        {list.map((m, i) => (
          <motion.li key={m.id} className="flex flex-col items-center text-center gap-2"
            initial={reduce ? false : { opacity: 0, scale: 0.6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 300, damping: 18, delay: reduce ? 0 : i * 0.06 }}>
            {m.earned ? (
              <PebbleShape colour={COLOUR[m.metric]} size={56} variant={i % 4} rotate={(i * 23) % 30 - 15} />
            ) : (
              <span className="grid place-items-center size-14 rounded-[45%_55%_50%_50%] border-2 border-dashed border-hairline" />
            )}
            <span className={`text-[14px] font-medium leading-tight ${m.earned ? "" : "text-whisper"}`}>{m.title}</span>
            <span className="text-[12.5px] text-whisper leading-tight">{m.whisper}<span className="sr-only">{m.earned ? ", earned" : ", not yet"}</span></span>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
