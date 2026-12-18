import { addDays, daysBetween } from "./dates";
import { METRICS, type DailyLog, type Metric, type Period } from "./types";

export type Pattern = { id: string; metric: Metric; title: string; detail: string; why: string };

/** Why a pattern like this can happen: specific to the pebble and to when it shows up. General information (NHS), not a diagnosis. */
function whyFor(kind: "peak" | "pre", m: Metric, day = 0): string {
  if (kind === "peak" && m === "pain") return day <= 3
    ? "Cramps are usually strongest in the first 1–3 days of a period, when prostaglandins make the womb muscle tighten. Heat and early pain relief often help."
    : "Ordinary period cramps usually ease after the first 2–3 days. Pain that peaks later, or lasts beyond the period, can have other causes such as endometriosis, so it is worth mentioning.";
  if (kind === "peak" && m === "flow") return day <= 2
    ? "Flow is usually heaviest on the first 1–2 days, then lighter. Heavy days can lower iron, so iron-rich food helps."
    : "Flow is usually heaviest on the first 1–2 days. A later peak, or bleeding beyond 7 days, can come from hormone changes, fibroids or thyroid problems: worth a mention.";
  if (kind === "pre" && m === "mood") return "Hormone shifts in the week or two before a period can bring low mood, irritability or anxiety (PMS). If it is severe every month, it may be PMDD, which can be treated.";
  return "Tiredness and poor sleep are common before a period (PMS). If you also bleed heavily, low iron can add to it; a blood test can check.";
}

const NAME: Record<Metric, string> = { pain: "pain", flow: "flow", mood: "mood", energy: "energy" };
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/**
 * Pattern reveals: plain observations from her own logs once two cycles exist.
 * Observations only, never interpretations or diagnoses.
 */
/** voice "you" for the patient's own screens, "her" for the doctor and the PDF. */
export function findPatterns(logs: DailyLog[], periods: Period[], voice: "you" | "her" = "you"): Pattern[] {
  const Poss = voice === "you" ? "Your" : "Her", poss = Poss.toLowerCase();
  const starts = [...periods].map((p) => p.start_date).sort();
  if (starts.length < 2) return [];
  const out: Pattern[] = [];
  const cycleDayOf = (d: string) => {
    const s = starts.filter((x) => x <= d).at(-1);
    return s ? daysBetween(s, d) + 1 : null;
  };

  for (const m of METRICS) {
    const all = logs.map((l) => l[m]).filter((v): v is number => typeof v === "number");
    if (all.length < 10) continue;
    const overall = avg(all);
    // Peak cycle day (needs the same day seen in at least two cycles).
    const byDay = new Map<number, number[]>();
    for (const l of logs) {
      const v = l[m]; const cd = cycleDayOf(l.log_date);
      if (typeof v !== "number" || !cd || cd > 40) continue;
      byDay.set(cd, [...(byDay.get(cd) ?? []), v]);
    }
    let best: { day: number; value: number } | null = null;
    for (const [day, vs] of byDay) {
      if (vs.length < 2) continue;
      const a = avg(vs);
      if (!best || a > best.value) best = { day, value: a };
    }
    if (best && (m === "pain" || m === "flow") && best.value - overall >= 1.5) {
      out.push({ id: `peak-${m}`, metric: m, title: `${Poss} ${NAME[m]} tends to peak around day ${best.day}`,
        detail: `On day ${best.day} of ${poss} cycles it averaged ${best.value.toFixed(1)}/10, against ${overall.toFixed(1)} overall.`, why: whyFor("peak", m, best.day) });
    }
    // The week before a period vs the rest (mood and energy).
    if (m === "mood" || m === "energy") {
      const pre: number[] = []; const rest: number[] = [];
      for (const l of logs) {
        const v = l[m]; if (typeof v !== "number") continue;
        const before = starts.some((s) => l.log_date < s && l.log_date >= addDays(s, -7));
        (before ? pre : rest).push(v);
      }
      if (pre.length >= 4 && rest.length >= 6 && avg(rest) - avg(pre) >= 1.2) {
        out.push({ id: `pre-${m}`, metric: m, title: `${Poss} ${NAME[m]} is usually lower in the week before ${poss} period`,
          detail: `${avg(pre).toFixed(1)}/10 in that week, against ${avg(rest).toFixed(1)} the rest of the time.`, why: whyFor("pre", m) });
      }
    }
  }
  return out;
}
