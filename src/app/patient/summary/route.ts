import { NextResponse } from "next/server";
import { getSession, loadHealth, loadPatientPlans } from "@/lib/data";
import { pdfResponse } from "@/lib/pdf/render";

export async function GET() {
  const { supabase, user, profile } = await getSession();
  if (!supabase || !user || profile?.role !== "patient") return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const [{ logs, periods }, plans] = await Promise.all([loadHealth(supabase, user.id), loadPatientPlans(supabase, user.id)]);
  const plan = plans.find((p) => p.status === "active");
  return pdfResponse({ name: profile.full_name, logs, periods, doctor: plan?.doctor?.full_name ?? null, followUp: plan?.follow_up_date ?? null }, profile.full_name);
}
