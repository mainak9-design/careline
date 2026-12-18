import { compareWords, stats, windows, type Flag } from "@/lib/cycle";
import { addDays, rangeLabel, shortDate, today } from "@/lib/dates";
import { detailsLine } from "@/lib/log-details";
import { METRICS, SIGN_LABELS, type DailyLog, type Metric, type Period } from "@/lib/types";
import { FlagCard } from "./FlagCard";
import { MetricPebble, METRIC_META } from "./Pebble";
import { CountUp, Reveal } from "./motion";

/** "This cycle vs last": averages count up, words stay factual. */
export function CycleCompare({ logs, periods, metrics = [...METRICS] }: { logs: DailyLog[]; periods: Period[]; metrics?: Metric[] }) {
  const w = windows(periods);
  const now = stats(logs, w.current);
  const before = stats(logs, w.previous);
  return (
    <Reveal className="pb-card p-6 sm:p-8">
      <h2 className="text-[22px]">{w.current.label} vs {w.previous.label.toLowerCase()}</h2>
      <p className="text-whisper text-[15px] mb-6">average on the days you logged · {rangeLabel(w.current.from, w.current.to)}</p>
      <ul className="grid sm:grid-cols-2 gap-4">
        {metrics.map((m) => (
          <li key={m} className="flex items-center gap-4 rounded-[20px] bg-canvas p-4">
            <MetricPebble metric={m} size={46} />
            <div className="min-w-0">
              <p className="text-[15px] text-whisper">{METRIC_META[m].label} · {now[m].days} days logged</p>
              <p className="text-[28px] font-semibold leading-tight tabular-nums">
                {now[m].average === null ? "–" : <CountUp to={now[m].average!} decimals={1} />}
                <span className="text-[15px] font-normal text-whisper"> / 10{now[m].highest !== null ? ` · highest ${now[m].highest}` : ""}</span>
              </p>
              <p className="text-[14px]">{compareWords(now[m].average, before[m].average)}</p>
            </div>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

/** Day by day for the last N days. Missing days say "not logged", never "no symptoms". */
export function DayList({ logs, periods, days = 21, metrics = [...METRICS] }: { logs: DailyLog[]; periods: Period[]; days?: number; metrics?: Metric[] }) {
  const t = today();
  const list = Array.from({ length: days }, (_, i) => addDays(t, -i));
  const inPeriod = (d: string) => periods.some((p) => d >= p.start_date && d <= (p.end_date ?? t));
  return (
    <Reveal className="pb-card p-6 sm:p-8">
      <h2 className="text-[22px]">Day by day</h2>
      <p className="text-whisper text-[15px] mb-5">the last {days} days · <span className="inline-block size-2.5 rounded-full bg-flow align-middle" /> period days</p>
      <ol className="divide-y divide-hairline">
        {list.map((d) => {
          const l = logs.find((x) => x.log_date === d);
          return (
            <li key={d} className="py-3 grid grid-cols-[84px_1fr] gap-3 items-start">
              <span className="text-[15px] font-medium flex items-center gap-2">
                {inPeriod(d) && <span className="size-2.5 rounded-full bg-flow" aria-label="period day" />}
                {d === t ? "Today" : shortDate(d)}
              </span>
              {l ? (
                <div className="min-w-0">
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[15px]">
                    {metrics.map((m) => (
                      <span key={m} className="tabular-nums"><span style={{ color: METRIC_META[m].colour }} className="font-semibold">{METRIC_META[m].label}</span> {l[m] ?? "–"}</span>
                    ))}
                  </div>
                  {detailsLine(l) && <p className="text-[14px] mt-1">{detailsLine(l)}</p>}
                  {l.signs.length > 0 && <p className="text-[14px] text-soon mt-1">{l.signs.map((s) => SIGN_LABELS[s]).join(" · ")}</p>}
                  {l.note && <p className="text-[14px] text-whisper mt-1 break-words">&ldquo;{l.note}&rdquo;</p>}
                </div>
              ) : (
                <span className="text-[15px] text-whisper/80">Not logged</span>
              )}
            </li>
          );
        })}
      </ol>
    </Reveal>
  );
}

export function FlagList({ flags, empty }: { flags: Flag[]; empty: string }) {
  return (
    <section aria-labelledby="flags-h" className="space-y-3">
      <h2 id="flags-h" className="text-[22px]">Warning signs</h2>
      {flags.length ? flags.map((f) => <FlagCard key={f.id} flag={f} />) : <p className="text-whisper">{empty}</p>}
    </section>
  );
}
