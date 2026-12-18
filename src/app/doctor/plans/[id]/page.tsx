import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { loadHealth, loadLabs, requireRole } from "@/lib/data";
import type { Plan, ShareStatus } from "@/lib/types";
import { PlanView } from "./PlanView";

export const metadata = { title: "Patient summary · Careline" };

export default async function PlanPage(props: PageProps<"/doctor/plans/[id]">) {
  const { id } = await props.params;
  const { supabase } = await requireRole("doctor");
  const { data } = await supabase.from("care_plans").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const plan = data as Plan;
  const [{ data: share }, { data: reviews }] = await Promise.all([
    supabase.from("shares").select("status").eq("plan_id", id).maybeSingle(),
    supabase.from("reviews").select("reviewed_at, note").eq("plan_id", id).order("reviewed_at", { ascending: false }),
  ]);
  const status = (share?.status ?? null) as ShareStatus | null;
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const shared = status === "active" && plan.patient_id;
  const [health, labs] = shared ? await Promise.all([loadHealth(supabase, plan.patient_id!), loadLabs(supabase, plan.patient_id!)]) : [{ logs: [], periods: [] }, []];
  return <PlanView plan={plan} status={status} reviews={reviews} logs={health.logs} periods={health.periods} labs={labs} origin={origin} />;
}
