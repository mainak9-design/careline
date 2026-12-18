import Link from "next/link";
import { File02Icon, Add01Icon } from "@hugeicons/core-free-icons";
import { GROUP_LABELS, TESTS, fmt, isTestKey, labelOf, latestByTest, pebblesBefore, rangeLabel, vsRange, type LabGroup, type LabResult } from "@/lib/labs";
import { shortDate } from "@/lib/dates";
import type { DailyLog } from "@/lib/types";
import { Icon } from "./Icon";
import { MetricPebble, METRIC_META } from "./Pebble";
import { Reveal } from "./motion";

type Report = { id: string; report_date: string; file_path: string | null; results: LabResult[] };
type Latest = LabResult & { previous?: LabResult };
const ORDER: (LabGroup | "other")[] = ["blood", "hormones", "sugar", "lipids", "vitals", "other"];

/**
 * Lab values next to her pebbles. Values outside the lab's own printed range come first, with her
 * pebbles from the 30 days before; the rest is a compact list. Careline adds no ranges and does not interpret.
 */
export function LabPanel({ reports, logs, who = "you", addHref, fileHref, demo = false }: {
  reports: Report[]; logs: DailyLog[]; who?: "you" | "her"; addHref?: string; fileHref?: (id: string) => string; demo?: boolean;
}) {
  const latest = latestByTest(reports.flatMap((r) => r.results));
  const newest = reports[0];
  const look = latest.filter((r) => { const s = vsRange(r); return s === "low" || s === "high"; });
  const rest = latest.filter((r) => !look.includes(r));
  const groups = ORDER.map((g) => ({ g, rows: rest.filter((r) => (isTestKey(r.test) ? TESTS[r.test].group : "other") === g) })).filter((x) => x.rows.length);
  const your = who === "you" ? "your" : "her";

  return (
    <Reveal className="pb-card p-6 sm:p-8">
      <section aria-labelledby="labs-h">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="labs-h" className="text-[22px]">Lab reports</h2>
            <p className="text-whisper text-[15px]">
              {newest ? `Latest ${shortDate(newest.report_date)} · ${latest.length} values · ${look.length ? `${look.length} outside the lab's range` : "all within the lab's ranges or no range given"}` : who === "you" ? "Add a blood test or check-up report. Careline reads it on your phone." : "No reports added yet."}
            </p>
          </div>
          {addHref && <Link href={addHref} className="btn btn-quiet"><Icon icon={Add01Icon} size={18} />Add a report</Link>}
        </div>

        {look.length > 0 && (
          <div className="mt-6">
            <h3 className="text-[15px] font-medium text-whisper mb-2">Outside the lab&apos;s range, next to {your} pebbles</h3>
            <ul className="grid sm:grid-cols-2 gap-3">
              {look.map((r) => <LookCard key={`${r.test}:${r.name}`} r={r} logs={logs} who={who} />)}
            </ul>
          </div>
        )}

        {groups.length > 0 && (
          <div className="mt-6 grid sm:grid-cols-2 gap-x-8 gap-y-5">
            {groups.map(({ g, rows }) => (
              <div key={g}>
                <h3 className="text-[15px] font-medium text-whisper mb-1">{g === "other" ? "Other" : GROUP_LABELS[g]}</h3>
                <ul className="divide-y divide-hairline">
                  {rows.filter((r) => r.test !== "bp_dia").map((r) => <Line key={`${r.test}:${r.name}`} r={r} dia={r.test === "bp_sys" ? rows.find((x) => x.test === "bp_dia") : undefined} />)}
                </ul>
              </div>
            ))}
          </div>
        )}

        {reports.some((r) => r.file_path) && fileHref && (
          <p className="mt-5 text-[15px] flex flex-wrap items-center gap-x-3">
            <span>Originals kept:</span>
            {reports.filter((r) => r.file_path).map((r) => demo ? <span key={r.id} className="text-whisper">{shortDate(r.report_date)}</span> : (
              <a key={r.id} href={fileHref(r.id)} target="_blank" rel="noopener" className="pb-link inline-flex items-center gap-1 min-h-11"><Icon icon={File02Icon} size={16} />{shortDate(r.report_date)}</a>
            ))}
          </p>
        )}
        {latest.length > 0 && (
          <p className="mt-5 text-[14px] text-whisper">
            Read from {your} report and checked by {who === "you" ? "you" : "her"}. &ldquo;Below&rdquo; and &ldquo;above&rdquo; use the lab&apos;s own printed range. Careline does not interpret results{who === "you" ? ": talk them through with your doctor" : ""}.
          </p>
        )}
      </section>
    </Reveal>
  );
}

function Status({ r }: { r: Latest }) {
  const s = vsRange(r);
  if (!s) return <span className="text-whisper">no range given</span>;
  return s === "in" ? <span className="text-energy">within {rangeLabel(r)}</span> : <span className="text-soon font-medium">{s === "low" ? "below" : "above"} {rangeLabel(r)}</span>;
}

function Trend({ r }: { r: Latest }) {
  if (!r.previous) return null;
  const d = r.value - r.previous.value;
  const word = Math.abs(d) < 1e-9 ? "same as" : d < 0 ? "down from" : "up from";
  return <span className="text-whisper">{word} {fmt(r.previous.value)} ({shortDate(r.previous.report_date)})</span>;
}

/** One compact line: name, value, lab range. */
function Line({ r, dia }: { r: Latest; dia?: Latest }) {
  if (dia) {
    return (
      <li className="py-2.5 flex items-baseline justify-between gap-4">
        <span className="min-w-0"><span className="font-medium">Blood pressure</span><span className="block text-[13px] text-whisper">top / bottom</span></span>
        <span className="shrink-0 tabular-nums"><span className="font-semibold">{fmt(r.value)}/{fmt(dia.value)}</span> <span className="text-[13px] text-whisper">mmHg</span></span>
      </li>
    );
  }
  return (
    <li className="py-2.5 flex items-baseline justify-between gap-4">
      <span className="min-w-0">
        <span className="font-medium">{labelOf(r)}</span>
        <span className="block text-[13px]"><Status r={r} />{r.previous && <> · <Trend r={r} /></>}</span>
      </span>
      <span className="shrink-0 tabular-nums text-right"><span className="font-semibold">{fmt(r.value)}</span> <span className="text-[13px] text-whisper">{r.unit}</span></span>
    </li>
  );
}

/** A value outside the lab's range, with the pebbles that matter for it. */
function LookCard({ r, logs, who }: { r: Latest; logs: DailyLog[]; who: "you" | "her" }) {
  const t = isTestKey(r.test) ? TESTS[r.test] : null;
  const near = t ? pebblesBefore(logs, r.report_date, t.metrics) : [];
  return (
    <li className="rounded-[20px] bg-soon-soft/60 p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-medium">{labelOf(r)}</p>
        <p className="text-[13px] text-whisper shrink-0">{shortDate(r.report_date)}</p>
      </div>
      <p className="text-[26px] font-semibold leading-tight tabular-nums">{fmt(r.value)}<span className="text-[15px] font-normal text-whisper"> {r.unit}</span></p>
      <p className="text-[14px]"><Status r={r} />{r.previous && <> · <Trend r={r} /></>}</p>
      {near.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-whisper">{who === "you" ? "Your" : "Her"} pebbles, 30 days before:</span>
          {near.map((n) => (
            <span key={n.metric} className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2 py-1 text-[13px]">
              <MetricPebble metric={n.metric} size={16} />{METRIC_META[n.metric].label} {n.avg}{n.periodDays ? " on period days" : ""}
            </span>
          ))}
        </div>
      )}
      {t && <p className="text-[13px] text-whisper mt-2">{t.why}</p>}
    </li>
  );
}
