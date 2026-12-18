import { addDays, daysBetween, today as todayFn } from "./dates";
import { METRICS, type DailyLog, type Metric, type Period } from "./types";

const byStart = (a: Period, b: Period) => a.start_date.localeCompare(b.start_date);

export function cycleLengths(periods: Period[]): number[] {
  const p = [...periods].sort(byStart);
  const out: number[] = [];
  for (let i = 1; i < p.length; i++) out.push(daysBetween(p[i - 1].start_date, p[i].start_date));
  return out;
}

export type Estimate =
  | { state: "need-more"; logged: number }
  | { state: "varies" }
  | { state: "ok"; from: string; to: string; average: number };

/** Next-period estimate: average of the last (up to) 6 cycles, shown as a range. Not for contraception. */
export function estimateNext(periods: Period[]): Estimate {
  const p = [...periods].sort(byStart);
  if (p.length < 2) return { state: "need-more", logged: p.length };
  const lengths = cycleLengths(p).slice(-6);
  if (Math.max(...lengths) - Math.min(...lengths) > 10) return { state: "varies" };
  const average = Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length);
  const next = addDays(p[p.length - 1].start_date, average);
  return { state: "ok", from: addDays(next, -2), to: addDays(next, 2), average };
}

export type Window = { from: string; to: string; label: string };

/** The current cycle and the one before it; falls back to the last 4 weeks vs the 4 before. */
export function windows(periods: Period[], today = todayFn()): { current: Window; previous: Window } {
  const p = [...periods].sort(byStart).filter((x) => x.start_date <= today);
  if (p.length >= 2) {
    const last = p[p.length - 1].start_date;
    const prev = p[p.length - 2].start_date;
    return {
      current: { from: last, to: today, label: "This cycle" },
      previous: { from: prev, to: addDays(last, -1), label: "Last cycle" },
    };
  }
  return {
    current: { from: addDays(today, -27), to: today, label: "Last 4 weeks" },
    previous: { from: addDays(today, -55), to: addDays(today, -28), label: "4 weeks before" },
  };
}

export type MetricStats = { average: number | null; highest: number | null; days: number };

export function stats(logs: DailyLog[], w: Window): Record<Metric, MetricStats> {
  const inside = logs.filter((l) => l.log_date >= w.from && l.log_date <= w.to);
  const out = {} as Record<Metric, MetricStats>;
  for (const m of METRICS) {
    const values = inside.map((l) => l[m]).filter((v): v is number => typeof v === "number");
    out[m] = {
      days: values.length,
      average: values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10 : null,
      highest: values.length ? Math.max(...values) : null,
    };
  }
  return out;
}

/** Plain facts, never "normal" or "abnormal". */
export function compareWords(now: number | null, before: number | null): string {
  if (now === null) return "not logged";
  if (before === null) return "no earlier data";
  const d = Math.round((now - before) * 10) / 10;
  if (Math.abs(d) < 0.5) return "about the same as before";
  return d > 0 ? `${d} higher than before` : `${Math.abs(d)} lower than before`;
}

export type FlagLevel = "urgent" | "soon" | "discuss";
export type Flag = { id: string; level: FlagLevel; title: string; action: string; date: string };

/**
 * Warning-sign rules (PRD section 8). Fixed, conservative, no diagnosis.
 * Wording must be reviewed by a qualified clinician before any real use.
 */
export function warningFlags(logs: DailyLog[], periods: Period[], today = todayFn()): Flag[] {
  const flags: Flag[] = [];
  const recent = (d: string) => daysBetween(d, today) <= 2;

  for (const l of logs) {
    if (l.signs.includes("unwell") && recent(l.log_date))
      flags.push({ id: `unwell-${l.log_date}`, level: "urgent", date: l.log_date,
        title: "You said you feel very unwell", action: "Seek urgent care now. Call 112 or go to the nearest emergency department." });
    if (l.signs.includes("soaking"))
      flags.push({ id: `soaking-${l.log_date}`, level: "soon", date: l.log_date,
        title: "Soaking through a pad or tampon every hour", action: "Contact your doctor today." });
    if (l.signs.includes("between"))
      flags.push({ id: `between-${l.log_date}`, level: "discuss", date: l.log_date,
        title: "Bleeding between periods or after sex", action: "Worth discussing with your doctor." });
  }

  const sorted = [...periods].sort(byStart);
  for (const p of sorted) {
    const end = p.end_date ?? today;
    const length = daysBetween(p.start_date, end) + 1;
    if (length > 7)
      flags.push({ id: `long-${p.start_date}`, level: "discuss", date: p.start_date,
        title: `Period lasting ${length} days`, action: "Worth discussing with your doctor." });
  }

  const { current } = windows(periods, today);
  const painful = logs.filter((l) => l.log_date >= current.from && (l.pain ?? 0) >= 8);
  if (painful.length >= 2)
    flags.push({ id: `pain-${current.from}`, level: "soon", date: painful[painful.length - 1].log_date,
      title: `Pain 8/10 or higher on ${painful.length} days`, action: "Contact your doctor if your usual pain relief isn't helping." });

  // Clots bigger than about 2.5 cm on several days are one of the NHS signs of heavy periods.
  const clotted = logs.filter((l) => l.log_date >= current.from && l.clots === true);
  if (clotted.length >= 2)
    flags.push({ id: `clots-${current.from}`, level: "discuss", date: clotted[clotted.length - 1].log_date,
      title: `Large clots on ${clotted.length} days this cycle`, action: "Worth discussing with your doctor: it can be a sign of heavy periods." });

  const lengths = cycleLengths(sorted);
  const lastTwo = lengths.slice(-2);
  if (lastTwo.length === 2 && lastTwo.every((n) => n < 21 || n > 35))
    flags.push({ id: "cycle-length", level: "discuss", date: sorted[sorted.length - 1].start_date,
      title: `Cycles of ${lastTwo.join(" and ")} days in a row`, action: "Worth discussing at your follow-up." });

  if (sorted.length && daysBetween(sorted[sorted.length - 1].start_date, today) >= 90)
    flags.push({ id: "no-period", level: "discuss", date: today,
      title: "No period logged for 90 days or more", action: "Worth discussing with your doctor." });

  const rank: Record<FlagLevel, number> = { urgent: 0, soon: 1, discuss: 2 };
  return flags.sort((a, b) => rank[a.level] - rank[b.level] || b.date.localeCompare(a.date));
}
