import { addDays, daysBetween, today as todayFn } from "./dates";
import { METRICS, type DailyLog, type Metric, type Period } from "./types";

/** Early rewards: so a woman without a doctor gets something back in her first days, not after two cycles. */

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** Progress towards the first pattern (patterns need 10 logs and 2 periods). */
export function patternProgress(logs: DailyLog[], periods: Period[]) {
  return { logs: Math.min(logs.length, 10), periods: Math.min(periods.length, 2), needLogs: Math.max(0, 10 - logs.length), needPeriods: Math.max(0, 2 - periods.length) };
}

export type FirstWeek = { days: number; averages: Record<Metric, number | null>; calmest: string | null; toughest: string | null };

/** "Your first week": shown from day 7 to day 21 after the first log, if she logged at least 3 of those days. */
export function firstWeek(logs: DailyLog[], today = todayFn()): FirstWeek | null {
  if (!logs.length) return null;
  const sorted = [...logs].sort((a, b) => a.log_date.localeCompare(b.log_date));
  const first = sorted[0].log_date;
  const age = daysBetween(first, today);
  if (age < 6 || age > 20) return null;
  const week = sorted.filter((l) => l.log_date < addDays(first, 7));
  if (week.length < 3) return null;
  const averages = Object.fromEntries(METRICS.map((m) => [m, avg(week.map((l) => l[m]).filter((v): v is number => typeof v === "number"))])) as Record<Metric, number | null>;
  const byMood = week.filter((l) => typeof l.mood === "number").sort((a, b) => b.mood! - a.mood!);
  const byPain = week.filter((l) => typeof l.pain === "number").sort((a, b) => b.pain! - a.pain!);
  return { days: week.length, averages, calmest: byMood[0]?.log_date ?? null, toughest: byPain[0] && byPain[0].pain! >= 4 ? byPain[0].log_date : null };
}

export type PeriodNumbers = {
  start: string; length: number; logged: number;
  heaviestDay: number | null; heaviestFlow: number | null; mostChanges: number | null; clotDays: number;
  painPeakDay: number | null; painPeak: number | null; reliefHelped: number; reliefTried: number;
};

/** "Your period, in numbers": the last finished period, for three weeks after it ends. */
export function periodNumbers(logs: DailyLog[], periods: Period[], today = todayFn()): PeriodNumbers | null {
  const done = [...periods].filter((p) => p.end_date && p.end_date <= today).sort((a, b) => a.start_date.localeCompare(b.start_date)).at(-1);
  if (!done?.end_date || daysBetween(done.end_date, today) > 21) return null;
  const inside = logs.filter((l) => l.log_date >= done.start_date && l.log_date <= done.end_date!);
  if (inside.length < 2) return null;
  const day = (d: string) => daysBetween(done.start_date, d) + 1;
  const flowMax = inside.filter((l) => typeof l.flow === "number").sort((a, b) => b.flow! - a.flow!)[0];
  const painMax = inside.filter((l) => typeof l.pain === "number").sort((a, b) => b.pain! - a.pain!)[0];
  const pads = inside.map((l) => l.pads).filter((v): v is number => typeof v === "number");
  const tried = inside.filter((l) => l.relief && l.relief !== "none");
  return {
    start: done.start_date, length: daysBetween(done.start_date, done.end_date) + 1, logged: inside.length,
    heaviestDay: flowMax ? day(flowMax.log_date) : null, heaviestFlow: flowMax?.flow ?? null,
    mostChanges: pads.length ? Math.max(...pads) : null, clotDays: inside.filter((l) => l.clots === true).length,
    painPeakDay: painMax ? day(painMax.log_date) : null, painPeak: painMax?.pain ?? null,
    reliefHelped: tried.filter((l) => l.relief === "helped" || l.relief === "some").length, reliefTried: tried.length,
  };
}
