import { addDays, today } from "./dates";
import type { PatientPlan } from "./data";
import type { DailyLog, Period } from "./types";

/** Fictional data for previews, tests and the intro. Never real patients. */
export function demoPatient(state: "new" | "joined" | "week" | "active" = "active", shared = true) {
  const t = today();
  if (state === "new") return { name: "Priya Nair", logs: [] as DailyLog[], periods: [] as Period[], plans: [] as PatientPlan[] };
  if (state === "joined") return {
    name: "Priya Nair", logs: [] as DailyLog[], periods: [] as Period[],
    plans: [{
      id: "priya", doctor_id: "d1", patient_id: "me", patient_label: "Priya", track_items: ["pain", "flow", "mood", "energy"],
      follow_up_date: addDays(t, 41), invite_code: "R4XN8B", invite_expires_at: addDays(t, 6), status: "active", created_at: t,
      doctor: { id: "d1", full_name: "Dr Meera Iyer", clinic: "Lotus Women's Clinic" },
      share: { plan_id: "priya", status: shared ? "active" : "paused" }, reviews: [],
    }] as unknown as PatientPlan[],
  };
  if (state === "week") {
    // A new user, eight days in: one short period logged, no doctor yet. Shows the early rewards.
    const periods: Period[] = [{ id: "w1", start_date: addDays(t, -7), end_date: addDays(t, -3) }];
    const rows: [number, number, number, number, number, number | null][] = [
      // daysAgo, pain, flow, mood, energy, pads
      [8, 2, 0, 6, 6, null], [7, 6, 7, 4, 3, 7], [6, 5, 6, 5, 3, 6], [5, 3, 4, 6, 5, 4], [3, 1, 1, 7, 6, 1], [2, 1, 0, 8, 7, null], [1, 2, 0, 7, 6, null],
    ];
    const logs = rows.map(([i, pain, flow, mood, energy, pads]) => ({
      id: `w${i}`, log_date: addDays(t, -i), pain, flow, mood, energy, pads, clots: i === 7 ? false : null,
      relief: i === 7 ? "some" : i === 6 ? "helped" : null, extras: i === 8 ? ["bloating"] : [], signs: [], note: i === 7 ? "Hot water bag and rest helped." : null,
    })) as DailyLog[];
    return { name: "Priya Nair", logs, periods, plans: [] as PatientPlan[] };
  }
  const periods: Period[] = [
    { id: "p1", start_date: addDays(t, -47), end_date: addDays(t, -42) },
    { id: "p2", start_date: addDays(t, -18), end_date: addDays(t, -13) },
  ];
  const logs: DailyLog[] = [];
  // A realistic shape: cramps and flow peak on days 1–2 and taper; mood and energy dip in the week
  // before a period, and energy is low on heavy days. Small day-to-day wobble so it never looks drawn.
  const PAIN = [7, 6, 4, 3, 2, 1], FLOW = [7, 6, 4, 3, 2, 1], ENERGY = [3, 3, 4, 5, 5, 6], MOOD = [5, 5, 6, 6, 7, 7];
  for (let i = 50; i >= 1; i--) {
    const d = addDays(t, -i);
    const p = periods.find((x) => d >= x.start_date && d <= x.end_date!);
    if (!p && (i % 6 === 0 || i % 11 === 0)) continue; // missed days, never during a period
    const pd = p ? Math.round((Date.parse(d) - Date.parse(p.start_date)) / 864e5) : -1;
    const preWeek = periods.some((x) => d < x.start_date && d >= addDays(x.start_date, -7));
    const w = (i * 7) % 3 - 1; // -1, 0 or 1
    logs.push({
      id: `l${i}`, log_date: d,
      pain: p ? PAIN[pd] : preWeek ? 3 + (w > 0 ? 1 : 0) : Math.max(0, 1 + w),
      flow: p ? FLOW[pd] : i === 29 ? 1 : 0,
      mood: p ? MOOD[pd] : preWeek ? 4 + (w > 0 ? 1 : 0) : 7 + w,
      energy: p ? ENERGY[pd] : preWeek ? 4 + (w < 0 ? -1 : 0) : 6 + w,
      pads: p ? [8, 7, 5, 4, 2, 1][pd] : null,
      clots: p ? (pd <= 1 && p.id === "p2" ? true : pd <= 2 ? false : null) : null,
      relief: p && pd <= 2 ? (pd === 0 ? "some" : "helped") : null,
      extras: preWeek ? (["bloating", ...(i % 2 ? ["acne"] : []), ...(i % 3 === 0 ? ["poor_sleep"] : [])] as DailyLog["extras"]) : [],
      signs: i === 29 ? ["between"] : [], note: i === 17 ? "Cramps eased after lunch with a hot water bottle." : i === 21 ? "Snappy and teary today, felt bloated." : null,
    } as DailyLog);
  }
  const plans = [{
    id: "plan1", doctor_id: "d1", patient_id: "me", patient_label: "Ananya", track_items: ["pain", "flow", "mood", "energy"],
    follow_up_date: addDays(t, 24), invite_code: "K7PM3Q", invite_expires_at: addDays(t, -20), status: "active", created_at: addDays(t, -50),
    doctor: { id: "d1", full_name: "Dr Meera Iyer", clinic: "Lotus Women's Clinic" },
    share: { plan_id: "plan1", status: "active" },
    reviews: [{ plan_id: "plan1", reviewed_at: addDays(t, -3) + "T10:00:00Z", note: "Thanks for logging. Keep going until our visit." }],
  }] as unknown as PatientPlan[];
  return { name: "Ananya Rao", logs, periods, plans };
}

/** A fictional caseload for the doctor demo: four patients, four different states. */
export function demoDoctor() {
  const t = today();
  const ananya = demoPatient("active");
  const tag = <T extends object>(rows: T[], patient_id: string) => rows.map((r) => ({ ...r, patient_id }));
  // Meera: a calmer, shorter history.
  const meeraLogs: DailyLog[] = Array.from({ length: 12 }, (_, k) => {
    const i = 12 - k;
    return { id: `m${i}`, log_date: addDays(t, -i), pain: 2 + (i % 2), flow: i > 9 ? 4 : 0, mood: 7, energy: 6, signs: [], note: null } as DailyLog;
  });
  const meeraPeriods: Period[] = [{ id: "mp1", start_date: addDays(t, -12), end_date: addDays(t, -8) }];
  const base = { doctor_id: "d1", track_items: ["pain", "flow", "mood", "energy"], created_at: addDays(t, -50) };
  const plans = [
    { ...base, id: "ananya", patient_id: "p-ananya", patient_label: "Ananya", follow_up_date: addDays(t, 24), invite_code: "K7PM3Q", invite_expires_at: addDays(t, -40), status: "active" },
    { ...base, id: "kavya", patient_id: "p-kavya", patient_label: "Kavya", follow_up_date: addDays(t, 9), invite_code: "M2QW7T", invite_expires_at: addDays(t, -30), status: "active" },
    { ...base, id: "priya", patient_id: null, patient_label: "Priya", follow_up_date: addDays(t, 41), invite_code: "R4XN8B", invite_expires_at: addDays(t, 6) + "T18:00:00Z", status: "invited" },
    { ...base, id: "meera", patient_id: "p-meera", patient_label: "Meera", follow_up_date: addDays(t, 63), invite_code: "H9TC3D", invite_expires_at: addDays(t, -14), status: "active" },
  ] as unknown as import("./types").Plan[];
  plans.sort((a, b) => a.follow_up_date.localeCompare(b.follow_up_date));
  const shares = [
    { plan_id: "ananya", status: "active" }, { plan_id: "kavya", status: "paused" }, { plan_id: "meera", status: "active" },
  ];
  const logs = [...tag(ananya.logs, "p-ananya"), ...tag(meeraLogs, "p-meera")];
  const periods = [...tag(ananya.periods, "p-ananya"), ...tag(meeraPeriods, "p-meera")];
  const reviews = [{ plan_id: "meera", reviewed_at: addDays(t, -2) + "T09:30:00Z", note: "Looks steady. See you in March." }];
  const health: Record<string, { logs: DailyLog[]; periods: Period[] }> = {
    ananya: { logs: ananya.logs, periods: ananya.periods }, meera: { logs: meeraLogs, periods: meeraPeriods },
  };
  return { plans, shares, logs, periods, reviews, health };
}

/** Ananya's fictional lab reports: an older one and a recent one, so the trend shows. Values echo her heavy, tiring periods. */
export function demoLabs() {
  const t = today();
  const r = (test: string, value: number, unit: string, lo: number | null, hi: number | null, date: string) => ({ test, name: "", value, unit, ref_low: lo, ref_high: hi, report_date: date });
  const older = addDays(t, -64), recent = addDays(t, -6);
  return [
    { id: "lab-recent", report_date: recent, file_path: "demo/sample.png", results: [
      r("hb", 10.4, "g/dL", 12, 15, recent), r("ferritin", 9, "ng/mL", 13, 150, recent), r("vitd", 14, "ng/mL", 30, 100, recent),
      r("b12", 310, "pg/mL", 211, 911, recent), r("tsh", 2.1, "µIU/mL", 0.4, 4.0, recent), r("fsh", 6.2, "mIU/mL", null, null, recent),
      r("lh", 11.8, "mIU/mL", null, null, recent), r("prolactin", 14, "ng/mL", 4.8, 23.3, recent), r("testosterone", 48, "ng/dL", 8, 60, recent),
      r("glucose_f", 92, "mg/dL", 70, 100, recent), r("hba1c", 5.4, "%", 4, 5.6, recent),
      r("bp_sys", 112, "mmHg", null, null, recent), r("bp_dia", 72, "mmHg", null, null, recent), r("weight", 58, "kg", null, null, recent), r("bmi", 22.1, "kg/m²", null, null, recent),
    ] },
    { id: "lab-older", report_date: older, file_path: null, results: [
      r("hb", 11.2, "g/dL", 12, 15, older), r("ferritin", 14, "ng/mL", 13, 150, older), r("tsh", 2.4, "µIU/mL", 0.4, 4.0, older),
    ] },
  ];
}
