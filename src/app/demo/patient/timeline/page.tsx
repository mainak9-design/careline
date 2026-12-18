import { CycleCompare, DayList, FlagList } from "@/components/Summary";
import { Enter } from "@/components/motion";
import { DownloadSummary, PatternCards } from "@/components/Engage";
import { findPatterns } from "@/lib/patterns";
import { PeriodRow } from "@/app/patient/timeline/PeriodRow";
import { warningFlags } from "@/lib/cycle";
import { shortDate } from "@/lib/dates";
import { demoPatient } from "@/lib/demo-data";
import { DemoShell } from "../../DemoShell";

export default function DemoTimeline() {
  const { name, logs, periods } = demoPatient("active");
  const flags = warningFlags(logs, periods);
  return (
    <DemoShell role="patient" name={name}>
      <div className="space-y-6">
        <Enter>
          <h1 className="text-[34px] sm:text-[44px]">Your timeline</h1>
          <p className="text-whisper mt-1">{logs.length} days logged since {shortDate(logs[0].log_date)}</p>
        </Enter>
        {logs.length > 0 && <div><DownloadSummary href="/demo/patient/summary" /></div>}
        <PatternCards patterns={findPatterns(logs, periods)} />
        <CycleCompare logs={logs} periods={periods} />
        <FlagList flags={flags} empty="None from what you've logged." />
        <section aria-labelledby="periods-h" className="pb-card p-6 sm:p-8">
          <h2 id="periods-h" className="text-[22px] mb-4">Periods</h2>
          <ul className="divide-y divide-hairline">{[...periods].reverse().map((p) => <PeriodRow key={p.id} period={p} demo />)}</ul>
        </section>
        <DayList logs={logs} periods={periods} />
      </div>
    </DemoShell>
  );
}
