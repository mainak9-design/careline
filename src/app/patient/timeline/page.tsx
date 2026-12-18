import { TrackOnView } from "@/components/Analytics";
import { CycleCompare, DayList, FlagList } from "@/components/Summary";
import { Enter, Float } from "@/components/motion";
import { JourneyWoman } from "@/components/PebbleWoman";
import { DownloadSummary, PatternCards, PebbleGuide } from "@/components/Engage";
import { findPatterns } from "@/lib/patterns";
import { warningFlags } from "@/lib/cycle";
import { loadHealth, loadLabs, requireRole } from "@/lib/data";
import { LabPanel } from "@/components/LabPanel";
import { shortDate } from "@/lib/dates";
import { PeriodRow } from "./PeriodRow";

export const metadata = { title: "Timeline · Careline" };

export default async function Timeline() {
  const { supabase, user } = await requireRole("patient");
  const [{ logs, periods }, labs] = await Promise.all([loadHealth(supabase, user.id), loadLabs(supabase, user.id)]);
  const flags = warningFlags(logs, periods);
  return (
    <div className="space-y-6">
      <TrackOnView event="timeline_viewed" role="patient" />
      <Enter className="flex items-end justify-between gap-6">
        <div>
          <h1 className="text-[34px] sm:text-[44px]">Your timeline</h1>
          <p className="text-whisper mt-1">{logs.length ? `${logs.length} days logged since ${shortDate(logs[0].log_date)}` : "Nothing logged yet. Your first log starts the story."}</p>
        </div>
        <Float className="shrink-0"><JourneyWoman stage="young" size={68} /></Float>
      </Enter>
      {logs.length > 0 && <div><DownloadSummary href="/patient/summary" /></div>}
      <PatternCards patterns={findPatterns(logs, periods)} />
      <CycleCompare logs={logs} periods={periods} />
      <LabPanel reports={labs} logs={logs} addHref="/patient/reports" fileHref={(id) => `/report-file/${id}`} />
        <PebbleGuide />
      <FlagList flags={flags} empty="None from what you've logged. If something worries you, contact your doctor anyway." />
      <section aria-labelledby="periods-h" className="pb-card p-6 sm:p-8">
        <h2 id="periods-h" className="text-[22px] mb-4">Periods</h2>
        {periods.length ? (
          <ul className="divide-y divide-hairline">{[...periods].reverse().map((p) => <PeriodRow key={p.id} period={p} />)}</ul>
        ) : <p className="text-whisper">No periods logged yet. Add one from Home.</p>}
      </section>
      <DayList logs={logs} periods={periods} />
    </div>
  );
}
