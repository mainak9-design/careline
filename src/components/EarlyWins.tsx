import { CheckmarkCircle02Icon, SparklesIcon } from "@hugeicons/core-free-icons";
import { shortDate } from "@/lib/dates";
import type { FirstWeek, PeriodNumbers } from "@/lib/early";
import { METRICS } from "@/lib/types";
import { Icon } from "./Icon";
import { CountUp } from "./motion";
import { MetricPebble, METRIC_META } from "./Pebble";
import { PebbleWoman } from "./PebbleWoman";

/** Before the first pattern: what's needed, shown as progress, never as pressure. */
export function PatternProgress({ logs, periods, needLogs, needPeriods }: { logs: number; periods: number; needLogs: number; needPeriods: number }) {
  const bars = [
    { label: "Days logged", have: logs, of: 10, left: needLogs, unit: needLogs === 1 ? "more day" : "more days" },
    { label: "Periods logged", have: periods, of: 2, left: needPeriods, unit: needPeriods === 1 ? "more period" : "more periods" },
  ];
  return (
    <section aria-labelledby="pp-h" className="pb-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="pp-h" className="text-[22px] inline-flex items-center gap-2"><Icon icon={SparklesIcon} size={20} />Your first pattern is on its way</h2>
          <p className="text-whisper text-[15px]">Careline looks for patterns once it can compare two cycles.</p>
        </div>
        <PebbleWoman pose="hold" hair="long" tone={6} dress="mood" hold="flow" className="w-[50px] h-auto shrink-0 -mt-1" />
      </div>
      <ul className="grid sm:grid-cols-2 gap-3 mt-4">
        {bars.map((b) => (
          <li key={b.label} className="rounded-[16px] bg-canvas p-4">
            <div className="flex justify-between text-[15px]"><span className="font-medium">{b.label}</span><span className="tabular-nums">{b.have} / {b.of}</span></div>
            <div className="h-2 rounded-full bg-hairline mt-2" role="progressbar" aria-label={b.label} aria-valuemin={0} aria-valuemax={b.of} aria-valuenow={b.have}>
              <div className="h-2 rounded-full bg-accent transition-[width] duration-700" style={{ width: `${(b.have / b.of) * 100}%` }} />
            </div>
            <p className="text-[14px] mt-2">{b.left ? `${b.left} ${b.unit} to go` : <span className="inline-flex items-center gap-1 text-energy"><Icon icon={CheckmarkCircle02Icon} size={16} />Done</span>}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "Your first week": a small reward at day 7. */
export function FirstWeekCard({ w }: { w: FirstWeek }) {
  return (
    <section aria-labelledby="fw-h" className="pb-card p-5 sm:p-6">
      <p className="text-[13px] font-semibold text-accent">A week of you</p>
      <h2 id="fw-h" className="text-[22px]">Your first week, in numbers</h2>
      <p className="text-whisper text-[15px]">{w.days} of 7 days logged. That&apos;s already a picture your doctor can use.</p>
      <ul className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
        {METRICS.map((m) => (
          <li key={m} className="rounded-[16px] bg-canvas p-3.5">
            <div className="flex items-center gap-2"><MetricPebble metric={m} size={24} /><span className="text-[14px] text-whisper">{METRIC_META[m].label}</span></div>
            <p className="text-[24px] font-semibold tabular-nums mt-1">{w.averages[m] === null ? "–" : <CountUp to={w.averages[m]!} decimals={1} />}<span className="text-[13px] font-normal text-whisper"> avg</span></p>
          </li>
        ))}
      </ul>
      {(w.calmest || w.toughest) && (
        <p className="text-[15px] mt-3">
          {w.calmest && <>Your brightest day was <span className="font-semibold">{shortDate(w.calmest)}</span>. </>}
          {w.toughest && <>The hardest was <span className="font-semibold">{shortDate(w.toughest)}</span>: worth a note on what helped.</>}
        </p>
      )}
    </section>
  );
}

/** "Your period, in numbers": after each period ends. */
export function PeriodNumbersCard({ p }: { p: PeriodNumbers }) {
  const facts: [string, React.ReactNode][] = [
    ["Lasted", <><CountUp to={p.length} /> days</>],
    ...(p.heaviestDay ? [["Heaviest", <>day {p.heaviestDay} · {p.heaviestFlow}/10</>] as [string, React.ReactNode]] : []),
    ...(p.mostChanges !== null ? [["Most changes", <>{p.mostChanges} in a day</>] as [string, React.ReactNode]] : []),
    ...(p.painPeakDay ? [["Pain peaked", <>day {p.painPeakDay} · {p.painPeak}/10</>] as [string, React.ReactNode]] : []),
  ];
  return (
    <section aria-labelledby="pn-h" className="pb-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[13px] font-semibold" style={{ color: "var(--pb-flow)" }}>Your last period</p>
          <h2 id="pn-h" className="text-[22px]">Your period, in numbers</h2>
          <p className="text-whisper text-[15px]">from {shortDate(p.start)} · {p.logged} days logged</p>
        </div>
        <MetricPebble metric="flow" size={44} />
      </div>
      <ul className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
        {facts.map(([k, v]) => (
          <li key={k} className="rounded-[16px] bg-canvas p-3.5">
            <p className="text-[14px] text-whisper">{k}</p>
            <p className="text-[19px] font-semibold tabular-nums mt-0.5">{v}</p>
          </li>
        ))}
      </ul>
      {(p.clotDays > 0 || p.reliefTried > 0) && (
        <p className="text-[15px] mt-3">
          {p.reliefTried > 0 && <>Pain relief helped on {p.reliefHelped} of {p.reliefTried} days you took it. </>}
          {p.clotDays > 0 && <>You noted large clots on {p.clotDays} {p.clotDays === 1 ? "day" : "days"}; that&apos;s worth mentioning to your doctor.</>}
        </p>
      )}
    </section>
  );
}
