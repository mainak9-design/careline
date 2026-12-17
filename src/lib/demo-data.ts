import { addDays, today } from "./dates";
import type { PatientPlan } from "./data";
import type { DailyLog, Period } from "./types";

/** Fictional data for previews, tests and the intro. Never real patients. */
export function demoPatient(state: "new" | "active" = "active") {
  const t = today();
  if (state === "new") return { name: "Ananya Rao", logs: [] as DailyLog[], periods: [] as Period[], plans: [] as PatientPlan[] };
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
