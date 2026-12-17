import { Wordmark } from "@/components/Brand";
import { Enter } from "@/components/motion";
import { MetricPebble, METRIC_META } from "@/components/Pebble";
import { JoinForm } from "@/app/join/[code]/JoinForm";
import { FrameMark } from "../../FrameMark";
import { addDays, shortDate, today } from "@/lib/dates";
import { METRICS } from "@/lib/types";

/** Demo of the invite + consent hand-off (any code works, nothing is saved). */
export default async function DemoJoin(props: PageProps<"/demo/join/[code]">) {
  const { code } = await props.params;
  return (
    <main id="main" className="min-h-dvh px-5 py-10 sm:py-16 pt-[max(2.5rem,env(safe-area-inset-top))]">
      <FrameMark />
      <div className="mx-auto max-w-xl">
        <Wordmark href="/demo/patient?state=new" />
        <Enter className="mt-10">
          <p className="text-whisper mb-2">An invite from your doctor · code {code.toUpperCase()}</p>
          <h1 className="text-[34px] sm:text-[40px] mb-3">Dr Meera Iyer asked you to keep track</h1>
          <p className="text-whisper mb-8">Lotus Women&apos;s Clinic · Follow-up around {shortDate(addDays(today(), 41))}</p>
          <div className="pb-card p-6 mb-8">
            <p className="font-medium mb-4">What to log, about ten seconds a day</p>
            <ul className="grid grid-cols-2 gap-4">
              {METRICS.map((m) => <li key={m} className="flex items-center gap-3"><MetricPebble metric={m} size={40} /><span>{METRIC_META[m].label}</span></li>)}
            </ul>
          </div>
          <JoinForm code={code} doctor="Meera Iyer" demo base="/demo" />
        </Enter>
      </div>
    </main>
  );
}
