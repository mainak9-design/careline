import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { TrackOnView } from "@/components/Analytics";
import { Icon } from "@/components/Icon";
import { CycleCompare, DayList, FlagList } from "@/components/Summary";
import { Enter } from "@/components/motion";
import { estimateNext, warningFlags } from "@/lib/cycle";
import { loadHealth, requireRole } from "@/lib/data";
import { daysBetween, rangeLabel, shortDate, today } from "@/lib/dates";
import type { Plan, ShareStatus } from "@/lib/types";
import { InvitePanel } from "./InvitePanel";
import { ReviewForm } from "./ReviewForm";

export const metadata = { title: "Patient summary · Careline" };

export default async function PlanPage(props: PageProps<"/doctor/plans/[id]">) {
  const { id } = await props.params;
  const { supabase } = await requireRole("doctor");
  const { data } = await supabase.from("care_plans").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const plan = data as Plan;
  const [{ data: share }, { data: reviews }] = await Promise.all([
    supabase.from("shares").select("status").eq("plan_id", id).maybeSingle(),
    supabase.from("reviews").select("reviewed_at, note").eq("plan_id", id).order("reviewed_at", { ascending: false }),
  ]);
  const status = (share?.status ?? null) as ShareStatus | null;
  const t = today();

  const header = (
    <Enter>
      <Link href="/doctor" className="pb-link inline-flex items-center gap-1 text-[15px] min-h-11"><Icon icon={ArrowLeft01Icon} size={18} />All follow-ups</Link>
      <h1 className="text-[34px] sm:text-[44px] mt-2">{plan.patient_label}</h1>
      <p className="text-whisper mt-1">Follow-up {shortDate(plan.follow_up_date)} · {Math.max(daysBetween(t, plan.follow_up_date), 0)} days away</p>
    </Enter>
  );

  if (plan.status === "invited") {
    const h = await headers();
    const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
    const expired = new Date(plan.invite_expires_at).getTime() < new Date().getTime();
    return <div className="space-y-6 max-w-2xl">{header}<InvitePanel planId={plan.id} code={plan.invite_code} expires={plan.invite_expires_at} expired={expired} origin={origin} patient={plan.patient_label} /></div>;
  }

  if (status !== "active" || !plan.patient_id) {
    return (
      <div className="space-y-6 max-w-2xl">
        {header}
        <div className="pb-card p-8">
          <h2 className="text-[22px] mb-2">{status === "stopped" ? `${plan.patient_label} has stopped sharing` : `${plan.patient_label} has paused sharing`}</h2>
          <p className="text-whisper">You can&apos;t see her logs while sharing is {status ?? "off"}. She can turn it back on from her app.</p>
        </div>
      </div>
    );
  }

  const { logs, periods } = await loadHealth(supabase, plan.patient_id);
  const flags = warningFlags(logs, periods);
  const est = estimateNext(periods);
  const lastReview = reviews?.[0];

  return (
    <div className="space-y-6">
      <TrackOnView event="summary_opened" role="doctor" />
      {header}
      <div className="grid sm:grid-cols-3 gap-3">
        <Fact label="Days logged" value={String(logs.length)} sub={logs.length ? `since ${shortDate(logs[0].log_date)}` : "none yet"} />
        <Fact label="Periods logged" value={String(periods.length)} sub={est.state === "ok" ? `next around ${rangeLabel(est.from, est.to)}` : est.state === "varies" ? "cycles vary" : "estimate needs 2"} />
        <Fact label="Warning signs" value={String(flags.length)} sub={flags.length ? "listed below, newest first" : "none from her logs"} />
      </div>
      <FlagList flags={flags} empty="None from her logs." />
      <CycleCompare logs={logs} periods={periods} metrics={plan.track_items} />
      <DayList logs={logs} periods={periods} metrics={plan.track_items} days={28} />
      <section aria-labelledby="review-h" className="pb-card p-6 sm:p-8">
        <h2 id="review-h" className="text-[22px]">Review</h2>
        {lastReview && (
          <p className="inline-flex items-center gap-1.5 text-energy font-medium mt-2"><Icon icon={CheckmarkCircle02Icon} size={18} />Last reviewed {shortDate(lastReview.reviewed_at.slice(0, 10))}</p>
        )}
        <p className="text-whisper text-[15px] mt-1 mb-5">{plan.patient_label} sees that you reviewed her log, and your note if you add one.</p>
        <ReviewForm planId={plan.id} />
      </section>
      <p className="text-[14px] text-whisper">Patient-reported data. Careline does not diagnose; warning signs are fixed rules to prompt a conversation.</p>
    </div>
  );
}

function Fact({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="pb-card p-5">
      <p className="text-[15px] text-whisper">{label}</p>
      <p className="text-[32px] font-semibold tabular-nums leading-tight">{value}</p>
      <p className="text-[14px] text-whisper">{sub}</p>
    </div>
  );
}
