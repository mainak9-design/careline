import { NextResponse, type NextRequest } from "next/server";
import { demoDoctor, demoLabs } from "@/lib/demo-data";
import { pdfResponse } from "@/lib/pdf/render";

export async function GET(_: NextRequest, ctx: RouteContext<"/demo/doctor/plans/[id]/summary">) {
  const { id } = await ctx.params;
  const d = demoDoctor();
  const plan = d.plans.find((p) => p.id === id);
  const health = d.health[id];
  if (!plan || !health) return NextResponse.json({ error: "Not shared" }, { status: 403 });
  return pdfResponse({ name: `${plan.patient_label} (demo)`, logs: health.logs, periods: health.periods, doctor: "Dr Meera Iyer", followUp: plan.follow_up_date, labs: id === "ananya" ? demoLabs().flatMap((r) => r.results) : [] }, `demo-${id}`);
}
