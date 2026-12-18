import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { PlanView } from "@/app/doctor/plans/[id]/PlanView";
import { demoDoctor, demoLabs } from "@/lib/demo-data";
import type { ShareStatus } from "@/lib/types";
import { DemoShell } from "../../../DemoShell";

export default async function DemoPlan(props: PageProps<"/demo/doctor/plans/[id]">) {
  const { id } = await props.params;
  const d = demoDoctor();
  const plan = d.plans.find((p) => p.id === id);
  if (!plan) notFound();
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}/demo`;
  const status = (d.shares.find((s) => s.plan_id === id)?.status ?? null) as ShareStatus | null;
  const health = d.health[id] ?? { logs: [], periods: [] };
  const reviews = d.reviews.filter((r) => r.plan_id === id);
  return (
    <DemoShell role="doctor" name="Meera Iyer">
      <PlanView plan={plan} status={status} reviews={reviews} logs={health.logs} periods={health.periods} labs={id === "ananya" ? demoLabs() : []} origin={origin} demo base="/demo" />
    </DemoShell>
  );
}
