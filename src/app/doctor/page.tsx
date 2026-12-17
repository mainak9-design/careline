import { requireRole } from "@/lib/data";
import type { Plan } from "@/lib/types";
import { DashboardView } from "./DashboardView";

export const metadata = { title: "Follow-ups · Careline" };

export default async function DoctorHome() {
  const { supabase, user } = await requireRole("doctor");
  const { data } = await supabase.from("care_plans").select("*").eq("doctor_id", user.id).neq("status", "closed").order("follow_up_date");
  const plans = (data ?? []) as Plan[];
  const ids = plans.map((p) => p.id);
  const patientIds = plans.map((p) => p.patient_id).filter(Boolean) as string[];
  const [shares, logs, periods, reviews] = await Promise.all([
    ids.length ? supabase.from("shares").select("plan_id, status").in("plan_id", ids) : { data: [] },
    patientIds.length ? supabase.from("daily_logs").select("*").in("patient_id", patientIds) : { data: [] },
    patientIds.length ? supabase.from("period_logs").select("*").in("patient_id", patientIds) : { data: [] },
    ids.length ? supabase.from("reviews").select("plan_id, reviewed_at").in("plan_id", ids) : { data: [] },
  ]);
  return <DashboardView plans={plans} shares={shares.data ?? []} logs={logs.data ?? []} periods={periods.data ?? []} reviews={reviews.data ?? []} />;
}
