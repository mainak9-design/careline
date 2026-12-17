import { windows } from "./cycle";
import { addDays, today as todayFn } from "./dates";
import { METRICS, type DailyLog, type Metric, type Period } from "./types";

/** One pebble per logged day in the current cycle. Colour = the pebble she felt most that day. */
export function jarPebbles(logs: DailyLog[], periods: Period[], today = todayFn()): { date: string; metric: Metric }[] {
  const { current } = windows(periods, today);
  return logs
    .filter((l) => l.log_date >= current.from && l.log_date <= today)
    .map((l) => {
      const scored = METRICS.filter((m) => typeof l[m] === "number");
      const metric = scored.length ? scored.reduce((a, b) => ((l[b] ?? 0) > (l[a] ?? 0) ? b : a)) : "flow";
      return { date: l.log_date, metric };
    });
}

export type ReadyItem = { id: string; label: string; done: boolean; weight: number; progress: number };

/** "Ready for your visit": progress toward a summary that is genuinely useful to a doctor. */
export function readiness(logs: DailyLog[], periods: Period[], sharing: boolean, hasDoctor: boolean, today = todayFn()) {
  const recent = logs.filter((l) => l.log_date >= addDays(today, -27)).length;
  const GOAL = 20;
  const items: ReadyItem[] = [
    { id: "days", label: `${Math.min(recent, GOAL)} of ${GOAL} days logged in the last 4 weeks`, weight: 60, done: recent >= GOAL, progress: Math.min(recent / GOAL, 1) },
    { id: "period", label: "Your last period logged", weight: 15, done: periods.length >= 1, progress: periods.length >= 1 ? 1 : 0 },
    { id: "cycle", label: "Two periods logged, so cycles can be compared", weight: 10, done: periods.length >= 2, progress: Math.min(periods.length / 2, 1) },
    { id: "doctor", label: hasDoctor ? "Sharing on with your doctor" : "Your doctor connected", weight: 15, done: sharing, progress: sharing ? 1 : 0 },
  ];
  const percent = Math.round(items.reduce((a, i) => a + i.weight * i.progress, 0));
  return { percent, items };
}

export type Milestone = { id: string; title: string; whisper: string; earned: boolean; metric: Metric };

/** Gentle milestones: for showing up, never for symptom scores. */
export function milestones(logs: DailyLog[], periods: Period[], sharing: boolean, readyPercent: number): Milestone[] {
  return [
    { id: "first-log", title: "First pebble", whisper: "your first day logged", earned: logs.length >= 1, metric: "pain" },
    { id: "one-week", title: "A week of you", whisper: "seven days logged", earned: logs.length >= 7, metric: "mood" },
    { id: "first-period", title: "Cycle started", whisper: "a period logged", earned: periods.length >= 1, metric: "flow" },
    { id: "compared", title: "Two cycles", whisper: "cycles can be compared", earned: periods.length >= 2, metric: "energy" },
    { id: "shared", title: "Not alone", whisper: "sharing with your doctor", earned: sharing, metric: "mood" },
    { id: "ready", title: "Visit ready", whisper: "a summary worth reading", earned: readyPercent >= 100, metric: "pain" },
  ];
}
