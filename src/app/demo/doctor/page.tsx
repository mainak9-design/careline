import { DashboardView } from "@/app/doctor/DashboardView";
import { demoDoctor } from "@/lib/demo-data";
import { DemoShell } from "../DemoShell";

export default function DemoDoctor() {
  const d = demoDoctor();
  return (
    <DemoShell role="doctor" name="Meera Iyer">
      <DashboardView plans={d.plans} shares={d.shares} logs={d.logs} periods={d.periods} reviews={d.reviews} base="/demo" />
    </DemoShell>
  );
}
