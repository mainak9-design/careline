import { NextResponse, type NextRequest } from "next/server";
import { getSession, loadHealth, loadLabs } from "@/lib/data";
import { pdfResponse } from "@/lib/pdf/render";
import type { Plan } from "@/lib/types";

/** The doctor's copy: only while the patient is actively sharing (enforced again by RLS). */
export async function GET(_: NextRequest, ctx: RouteContext<"/doctor/plans/[id]/summary">) {
  const { id } = await ctx.params;
  const { supabase, profile } = await getSession();
  if (!supabase || profile?.role !== "doctor") return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { data } = await supabase.from("care_plans").select("*").eq("id", id).maybeSingle();
  const plan = data as Plan | null;
  const { data: share } = await supabase.from("shares").select("status").eq("plan_id", id).maybeSingle();
  if (!plan || !plan.patient_id || share?.status !== "active") return NextResponse.json({ error: "Not shared" }, { status: 403 });
  const [{ logs, periods }, reports] = await Promise.all([loadHealth(supabase, plan.patient_id), loadLabs(supabase, plan.patient_id)]);
  return pdfResponse({ name: plan.patient_label, logs, periods, doctor: `Dr ${profile.full_name.replace(/^Dr\.?\s*/i, "")}`, followUp: plan.follow_up_date, metrics: plan.track_items, labs: reports.flatMap((r) => r.results) }, plan.patient_label);
}
