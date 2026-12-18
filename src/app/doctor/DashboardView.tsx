import Link from "next/link";
import { Add01Icon, Alert02Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/Icon";
import { Moon } from "@/components/Moon";
import { JourneyWoman } from "@/components/PebbleWoman";
import { Enter, Float, Reveal } from "@/components/motion";
import { warningFlags } from "@/lib/cycle";
import { daysBetween, shortDate, today } from "@/lib/dates";
import type { DailyLog, Period, Plan } from "@/lib/types";

type Row = Record<string, unknown>;

/** The doctor's follow-ups list, given its data. The real page loads it; /demo passes fictional patients. */
export function DashboardView({ plans, shares, logs, periods, reviews, base = "" }: {
  plans: Plan[]; shares: { plan_id: string; status: string }[]; logs: Row[]; periods: Row[]; reviews: { plan_id: string; reviewed_at: string }[]; base?: string;
}) {
  const t = today();

  return (
    <div className="space-y-6">
      <Enter className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-end gap-1 mb-2" aria-hidden="true"><JourneyWoman stage="midlife" className="w-[34px] h-auto" /><JourneyWoman stage="young" className="w-[34px] h-auto -ml-1" /><JourneyWoman stage="later" className="w-[34px] h-auto -ml-1" /></div>
          <h1 className="text-[34px] sm:text-[44px]">Your follow-ups</h1>
          <p className="text-whisper mt-1">{plans.length ? `${plans.length} open, soonest first` : "Create a plan, send the invite, read the summary before the visit."}</p>
        </div>
        <Link href={`${base}/doctor/new`} className="btn btn-primary"><Icon icon={Add01Icon} size={18} />New follow-up plan</Link>
      </Enter>

      {plans.length === 0 ? (
        <Reveal className="pb-card p-10 grid place-items-center text-center gap-4">
          <div className="flex items-end gap-1" aria-hidden="true"><Float delay={0.4}><JourneyWoman stage="teen" className="w-[46px] h-auto" /></Float><Float><Moon size={88} /></Float><Float delay={1.1}><JourneyWoman stage="later" className="w-[50px] h-auto" /></Float></div>
          <h2 className="text-[24px]">No follow-ups yet</h2>
          <p className="text-whisper max-w-md">Start a plan for a patient you&apos;ve asked to track symptoms. You&apos;ll get a code to send her on WhatsApp.</p>
          <Link href={`${base}/doctor/new`} className="btn btn-primary mt-2">Create your first plan</Link>
        </Reveal>
      ) : (
        <ul className="grid gap-3">
          {plans.map((p, i) => {
            const share = shares.find((s) => s.plan_id === p.id);
            const pl = (logs as DailyLog[]).filter((l) => (l as DailyLog & { patient_id: string }).patient_id === p.patient_id).map((l) => ({ ...l, signs: l.signs ?? [] }));
            const pp = (periods as Period[]).filter((x) => (x as Period & { patient_id: string }).patient_id === p.patient_id);
            const flags = share?.status === "active" ? warningFlags(pl, pp).filter((f) => f.level !== "discuss" || daysBetween(f.date, t) <= 30) : [];
            const last = pl.map((l) => l.log_date).sort().at(-1);
            const reviewed = reviews.some((r) => r.plan_id === p.id);
            const days = daysBetween(t, p.follow_up_date);
            const statusText = p.status === "invited" ? "Invite sent" : share?.status === "active" ? (last ? `Last log ${shortDate(last)}` : "No logs yet") : `Sharing ${share?.status ?? "off"}`;
            return (
              <Reveal as="li" key={p.id} delay={Math.min(i * 0.05, 0.3)}>
                <Link href={`${base}/doctor/plans/${p.id}`} className="pb-card p-5 sm:p-6 flex items-center gap-4 sm:gap-6">
                  <div className="text-center w-16 shrink-0">
                    <p className="text-[28px] font-semibold leading-none tabular-nums">{Math.max(days, 0)}</p>
                    <p className="text-[13px] text-whisper mt-1">days</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[18px] truncate">{p.patient_label}</p>
                    <p className="text-[15px] text-whisper">Follow-up {shortDate(p.follow_up_date)}</p>
                    <p className="text-[15px] text-whisper">{statusText}{reviewed ? " · reviewed" : ""}</p>
                  </div>
                  {flags.length > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-soon-soft text-soon px-3 py-1 text-[14px] font-medium">
                      <Icon icon={Alert02Icon} size={16} />{flags.length}<span className="sr-only"> warning signs</span>
                    </span>
                  )}
                  <Icon icon={ArrowRight01Icon} size={20} className="text-whisper shrink-0" />
                </Link>
              </Reveal>
            );
          })}
        </ul>
      )}
    </div>
  );
}
