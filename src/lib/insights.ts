import { estimateNext } from "./cycle";
import { addDays, daysBetween, today as todayFn } from "./dates";
import type { DailyLog, Metric, Period } from "./types";

export type Insight = { id: string; kicker: string; title: string; body: string; tip: string; metric: Metric };

/** General information, written to be safe and kind. Reviewed by a clinician before real use. */
const LIB: Record<string, Insight[]> = {
  start: [
    { id: "s1", kicker: "Getting started", title: "Your body keeps a pattern", body: "Pain, flow, mood and energy often follow your cycle. A few weeks of check-ins is enough to start seeing it.", tip: "Log today, even if you feel fine. Good days are part of the picture too.", metric: "mood" },
    { id: "s2", kicker: "Getting started", title: "Day 1 is the first day of bleeding", body: "Cycles are counted from the first day of real bleeding, not spotting. Logging that day unlocks your cycle ring.", tip: "Add your last period from Home, roughly is fine.", metric: "flow" },
  ],
  period: [
    { id: "p1", kicker: "Your period", title: "Heat helps cramps", body: "A warm compress or hot water bottle on your lower belly relaxes the muscles that cause period cramps.", tip: "If your usual pain relief isn't helping, tell your doctor. Strong pain is worth a conversation.", metric: "pain" },
    { id: "p2", kicker: "Your period", title: "Iron matters on heavy days", body: "Heavy bleeding can lower iron, which can leave you tired and breathless. Lentils, greens and jaggery help.", tip: "Soaking a pad or tampon every hour? Contact your doctor today.", metric: "flow" },
    { id: "p3", kicker: "Your period", title: "Low energy is common now", body: "Many people feel more tired in the first days of a period. Gentle movement like walking can ease cramps and lift mood.", tip: "Rest counts as self-care. You don't have to push through.", metric: "energy" },
  ],
  follicular: [
    { id: "f1", kicker: "After your period", title: "Energy often rises now", body: "As oestrogen climbs after your period, many people feel more energetic and social.", tip: "A good week to plan things you've been putting off.", metric: "energy" },
    { id: "f2", kicker: "After your period", title: "Notice your good days", body: "Logging good days is as useful as logging hard ones: it shows your doctor what changes, and when.", tip: "Ten seconds today makes next month's comparison clearer.", metric: "mood" },
  ],
  ovulation: [
    { id: "o1", kicker: "Mid-cycle", title: "A one-sided twinge is common", body: "Some people feel a short, one-sided ache around the middle of their cycle, when an egg is released.", tip: "Sudden severe pain is different: seek urgent care.", metric: "pain" },
    { id: "o2", kicker: "Mid-cycle", title: "Light spotting can happen", body: "A little spotting mid-cycle can be normal for some people. Bleeding between periods is still worth mentioning to your doctor.", tip: "Tick 'bleeding between periods' if it happens, so it reaches your summary.", metric: "flow" },
  ],
  luteal: [
    { id: "l1", kicker: "Before your period", title: "Mood can dip before a period", body: "In the week before a period, hormone shifts can bring low mood, irritability or tender breasts. You're not imagining it.", tip: "If low mood affects daily life, your doctor can help. That's what the summary is for.", metric: "mood" },
    { id: "l2", kicker: "Before your period", title: "Bloating is common now", body: "Water retention before a period can cause bloating. Less salt and more water can help a little.", tip: "Note it in today's log so you can see if it repeats.", metric: "energy" },
  ],
  late: [
    { id: "x1", kicker: "Your cycle", title: "Cycles shift sometimes", body: "Stress, illness, travel and big changes can move a period by days. One late period is common; a pattern is worth discussing.", tip: "If you could be pregnant, a home test is reliable from the day your period is due.", metric: "flow" },
  ],
  hardDay: [
    { id: "h1", kicker: "After a hard day", title: "Yesterday sounded difficult", body: "Strong pain is not something you have to just put up with. Your logs help your doctor see how often it happens.", tip: "If usual pain relief isn't helping, contact your doctor. If pain is sudden and severe, call 112.", metric: "pain" },
  ],
  lowMood: [
    { id: "m1", kicker: "Looking after you", title: "Low days deserve care too", body: "Talking to someone you trust, a short walk outside, or a warm drink can make a heavy day lighter.", tip: "If you feel hopeless or think about harming yourself, call Tele-MANAS on 14416, free and confidential.", metric: "mood" },
  ],
};

export function phaseFor(periods: Period[], today = todayFn()): { phase: keyof typeof LIB; cycleDay: number | null } {
  const last = [...periods].map((p) => p.start_date).filter((d) => d <= today).sort().at(-1);
  if (!last) return { phase: "start", cycleDay: null };
  const day = daysBetween(last, today) + 1;
  const est = estimateNext(periods);
  const len = est.state === "ok" ? est.average : 28;
  const open = periods.find((p) => p.start_date === last);
  if (day <= 5 || (open && !open.end_date && day <= 8)) return { phase: "period", cycleDay: day };
  const ov = len - 14;
  if (day >= ov - 2 && day <= ov + 1) return { phase: "ovulation", cycleDay: day };
  if (day < ov - 2) return { phase: "follicular", cycleDay: day };
  if (day <= len + 3) return { phase: "luteal", cycleDay: day };
  return { phase: "late", cycleDay: day };
}

/** Today's card: reacts to yesterday first (kindness before information), then the cycle phase. */
export function todaysInsight(logs: DailyLog[], periods: Period[], today = todayFn()): Insight {
  const y = logs.find((l) => l.log_date === addDays(today, -1));
  if (y && typeof y.pain === "number" && y.pain >= 7) return LIB.hardDay[0];
  if (y && typeof y.mood === "number" && y.mood <= 3) return LIB.lowMood[0];
  const { phase } = phaseFor(periods, today);
  const list = LIB[phase];
  const seed = [...today].reduce((a, c) => a + c.charCodeAt(0), 0);
  return list[seed % list.length];
}
