"use client";
import { motion, useReducedMotion } from "motion/react";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/Icon";
import { MetricPebble, METRIC_META } from "@/components/Pebble";
import { METRICS, type DailyLog } from "@/lib/types";
import { useLogSheet } from "./LogSheet";

/** Today: four tappable pebbles. Each opens the log sheet with that pebble already switched on. */
export function TodayCard({ todayLog, recent, logCount, doctorName, demo }: {
  todayLog: DailyLog | null; recent: DailyLog[]; logCount: number; doctorName: string | null; demo?: boolean;
}) {
  const reduce = useReducedMotion();
  const { openSheet, sheet } = useLogSheet({ existing: todayLog, recent, firstTime: logCount === 0, logCount, doctorName, demo });
  return (
    <div className="pb-card p-6 sm:p-8 h-full">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px]">Today</h2>
          <p className="text-whisper text-[15px]">{todayLog ? "tap a pebble to change it" : "tap a pebble to start · about ten seconds"}</p>
        </div>
        {todayLog && <span className="inline-flex items-center gap-1.5 text-[14px] text-energy font-medium"><Icon icon={CheckmarkCircle02Icon} size={18} />Saved</span>}
      </div>
      <ul className="grid grid-cols-4 gap-1 sm:gap-3 my-6">
        {METRICS.map((m, i) => {
          const v = todayLog?.[m];
          return (
            <li key={m}>
              <motion.button type="button" onClick={() => openSheet(m)}
                aria-label={`${METRIC_META[m].label}${typeof v === "number" ? `, ${v} out of 10` : ", not logged"}. Tap to log.`}
                className="w-full flex flex-col items-center gap-2 rounded-[22px] py-3 hover:bg-canvas transition-colors"
                whileHover={reduce ? undefined : { y: -6, rotate: i % 2 ? 6 : -6 }}
                whileTap={reduce ? undefined : { scale: 0.86 }}
                transition={{ type: "spring", stiffness: 400, damping: 14 }}>
                <motion.span className="block"
                  animate={reduce || todayLog ? undefined : { y: [0, -5, 0], rotate: [0, i % 2 ? 4 : -4, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: i * 0.35 }}>
                  <MetricPebble metric={m} size={56} />
                </motion.span>
                <span className="text-[14px] text-whisper">{METRIC_META[m].label}</span>
                <span className="text-[19px] font-semibold tabular-nums">{typeof v === "number" ? v : "–"}</span>
              </motion.button>
            </li>
          );
        })}
      </ul>
      <button className="btn btn-primary w-full sm:w-auto" onClick={() => openSheet()}>{todayLog ? "Edit today" : "Log how you feel"}</button>
      {sheet}
    </div>
  );
}
