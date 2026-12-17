import { addDays, today } from "./dates";
import type { PatientPlan } from "./data";
import type { DailyLog, Period } from "./types";

/** Fictional data for previews, tests and the intro. Never real patients. */
export function demoPatient(state: "new" | "joined" | "active" = "active", shared = true) {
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
  const periods: Period[] = [
    { id: "p1", start_date: addDays(t, -47), end_date: addDays(t, -42) },
    { id: "p2", start_date: addDays(t, -18), end_date: addDays(t, -13) },
  ];
  const logs: DailyLog[] = [];
  for (let i = 44; i >= 1; i--) {
    if (i % 6 === 0 || i % 11 === 0) continue; // missed days
    const d = addDays(t, -i);
    const inPeriod = periods.some((p) => d >= p.start_date && d <= p.end_date!);
    const wave = Math.round(3 + 2 * Math.sin(i / 3));
    logs.push({
      id: `l${i}`, log_date: d,
      pain: inPeriod ? Math.min(9, wave + 4) : Math.max(0, wave - 1),
      flow: inPeriod ? 5 + (i % 3) : i % 4 === 0 ? 1 : 0,
      mood: inPeriod ? 4 : 6 + (i % 3),
      energy: inPeriod ? 3 : 5 + (i % 3),
      signs: i === 16 ? ["between"] : [], note: i === 15 ? "Cramps eased after lunch." : null,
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
