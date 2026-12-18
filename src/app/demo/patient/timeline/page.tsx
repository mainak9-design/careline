import { CycleCompare, DayList, FlagList } from "@/components/Summary";
import { Enter, Float } from "@/components/motion";
import { PebbleWoman } from "@/components/PebbleWoman";
import { DownloadSummary, PatternCards, PebbleGuide } from "@/components/Engage";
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
        <Enter className="flex items-end justify-between gap-6">
          <div>
            <h1 className="text-[34px] sm:text-[44px]">Your timeline</h1>
            <p className="text-whisper mt-1">{logs.length} days logged since {shortDate(logs[0].log_date)}</p>
          </div>
          <Float className="shrink-0"><PebbleWoman size={68} pose="hold" hair="bun" tone={0} dress="plum" hold="energy" /></Float>
        </Enter>
        {logs.length > 0 && <div><DownloadSummary href="/demo/patient/summary" /></div>}
        <PatternCards patterns={findPatterns(logs, periods)} />
        <CycleCompare logs={logs} periods={periods} />
        <PebbleGuide />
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
