import { NextResponse } from "next/server";
import { getSession, loadHealth } from "@/lib/data";
import { today } from "@/lib/dates";

// Download my data: everything Careline holds about the signed-in patient, as JSON.
export async function GET() {
  const { supabase, user, profile } = await getSession();
  if (!supabase || !user || profile?.role !== "patient") return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { logs, periods } = await loadHealth(supabase, user.id);
  const { data: shares } = await supabase.from("shares").select("plan_id, status, granted_at, updated_at").eq("patient_id", user.id);
  const body = JSON.stringify({ exported: today(), profile: { name: profile.full_name }, daily_logs: logs, periods, shares }, null, 2);
  return new NextResponse(body, {
    headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="careline-${today()}.json"`, "Cache-Control": "no-store" },
  });
}
