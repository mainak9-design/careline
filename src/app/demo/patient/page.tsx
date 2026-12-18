import { HomeView } from "@/app/patient/HomeView";
import { today } from "@/lib/dates";
import { demoPatient } from "@/lib/demo-data";
import { METRICS, SIGNS, type DailyLog, type Metric, type Sign } from "@/lib/types";
import { DemoShell } from "../DemoShell";

export default async function DemoPatientHome(props: PageProps<"/demo/patient">) {
  const sp = await props.searchParams;
  const state = sp.state === "new" ? "new" : sp.state === "joined" ? "joined" : sp.state === "week" ? "week" : "active";
  const d = demoPatient(state, sp.shared !== "0");
  const t = today();
  if (typeof sp.log === "string" && sp.log) {
    const log = { id: "demo-today", log_date: t, pain: null, flow: null, mood: null, energy: null, signs: [] as Sign[], note: null } as unknown as DailyLog;
    for (const part of sp.log.split("_")) {
      const [k, v] = part.split("-");
      if (k === "sign" && (SIGNS as readonly string[]).includes(v)) log.signs.push(v as Sign);
      else if ((METRICS as readonly string[]).includes(k) && /^(10|[0-9])$/.test(v)) (log as unknown as Record<Metric, number>)[k as Metric] = Number(v);
    }
    d.logs = [...d.logs.filter((l) => l.log_date !== t), log];
  }
  if (typeof sp.period === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.period) && sp.period <= t && !d.periods.some((p) => p.start_date === sp.period)) {
    d.periods = [...d.periods.map((p) => ({ ...p, end_date: p.end_date ?? p.start_date })), { id: "demo-period", start_date: sp.period, end_date: null }];
  }
  return (
    <DemoShell role="patient" name={d.name}>
      <HomeView name={d.name} logs={d.logs} periods={d.periods} plans={d.plans} demo joined={sp.joined === "1"} forceIntro={sp.intro === "1"} />
    </DemoShell>
  );
}
