import Link from "next/link";
import { ArrowRight01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { FlagCard } from "@/components/FlagCard";
import { Icon } from "@/components/Icon";
import { Moon } from "@/components/Moon";
import { JourneyWoman } from "@/components/PebbleWoman";
import { CycleRing, Enter, Float, Reveal } from "@/components/motion";
import { Milestones, PebbleJar, ReadyMeter } from "@/components/Progress";
import { estimateNext, warningFlags, windows } from "@/lib/cycle";
import { respondTo } from "@/lib/empathy";
import { jarPebbles, milestones, readiness } from "@/lib/progress";
import type { PatientPlan } from "@/lib/data";
import { daysBetween, rangeLabel, shortDate, today } from "@/lib/dates";
import type { DailyLog, Period } from "@/lib/types";
import { ConnectDoctor } from "./ConnectDoctor";
import { FirstSteps } from "./FirstSteps";
import { PeriodCard } from "./PeriodCard";
import { TodayCard } from "./TodayCard";
import { IntroGate } from "@/components/IntroStory";
import { InstallCard } from "@/components/Pwa";
import { CommunityNudge, InsightCard, PatternCards, ReminderCard } from "@/components/Engage";
import { todaysInsight } from "@/lib/insights";
import { findPatterns } from "@/lib/patterns";
import { FirstWeekCard, PatternProgress, PeriodNumbersCard } from "@/components/EarlyWins";
import { firstWeek, patternProgress, periodNumbers } from "@/lib/early";
import { FeedbackPrompt } from "@/components/Feedback";
import { InviteFriendLink } from "@/components/InviteFriend";

/** The patient home, given its data. The real page loads it from Supabase; /dev/patient passes fictional data. */
export function HomeView({ name, logs, periods, plans, joined = false, demo = false, forceIntro = false }: {
  name: string; logs: DailyLog[]; periods: Period[]; plans: PatientPlan[]; joined?: boolean; demo?: boolean; forceIntro?: boolean;
}) {
  const base = demo ? "/demo" : "";
  const t = today();
  const todayLog = logs.find((l) => l.log_date === t) ?? null;
  const est = estimateNext(periods);
  const lastStart = periods.at(-1)?.start_date ?? null;
  const cycleDay = lastStart && lastStart <= t ? daysBetween(lastStart, t) + 1 : null;
  const cycleLength = est.state === "ok" ? est.average : 28;
  const openPeriod = periods.find((p) => !p.end_date) ?? null;
  const flags = warningFlags(logs, periods).filter((f) => f.level !== "discuss" && daysBetween(f.date, t) <= 7);
  const plan = plans.find((p) => p.status === "active") ?? null;
  const daysToFollowUp = plan ? daysBetween(t, plan.follow_up_date) : null;
  const lastReview = plan?.reviews[0] ?? null;
  const first = name.split(" ")[0];
  const doctorName = plan?.doctor?.full_name.replace(/^Dr\.?\s*/i, "") ?? null;
  const sharing = plan?.share?.status === "active";
  const ready = readiness(logs, periods, sharing, !!plan);
  const stones = milestones(logs, periods, sharing, ready.percent);
  const jar = jarPebbles(logs, periods);
  const questOpen = logs.length === 0 || periods.length === 0;
  const greeting = todayLog ? respondTo(todayLog, todayLog.signs, t, null) : null;
  const recent = logs.slice(-31);
  const insight = todaysInsight(logs, periods);
  const patterns = findPatterns(logs, periods);
  const periodNums = periodNumbers(logs, periods);
  const week = firstWeek(logs);

  return (
    <div className="space-y-6">
      <IntroGate isNew={logs.length === 0 && periods.length === 0} force={forceIntro} />
      <Enter className="flex items-end justify-between gap-6">
        <div>
        <p className="text-whisper">{new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(new Date())}</p>
        <h1 className="text-[34px] sm:text-[44px] mt-1">{todayLog ? (greeting?.mood === "soft" ? `Go gently today, ${first}.` : `Logged for today, ${first}.`) : `How are you today, ${first}?`}</h1>
        </div>
        <div className="shrink-0 flex items-end" aria-hidden="true"><Float delay={0.6}><JourneyWoman stage="young" className="w-[38px] sm:w-[50px] h-auto -mr-1" /></Float><Float><Moon size={84} mood={greeting?.mood ?? "calm"} className="size-16 sm:size-[84px]" /></Float></div>
      </Enter>

      {joined && plan && (
        <p role="status" className="rounded-[20px] bg-accent-soft p-4">You&apos;ve joined Dr {plan.doctor?.full_name.replace(/^Dr\.?\s*/i, "")}&apos;s follow-up plan.</p>
      )}

      {flags.map((f) => <FlagCard key={f.id} flag={f} />)}


      {questOpen && <FirstSteps name={first} logged={logs.length > 0} periodLogged={periods.length > 0} doctorConnected={!!plan} recent={recent} doctorName={doctorName} demo={demo} />}

      <div className="grid lg:grid-cols-[1.25fr_1fr] gap-6">
        <Reveal className="h-full"><TodayCard todayLog={todayLog} recent={recent} logCount={logs.length} doctorName={doctorName} demo={demo} /></Reveal>

        <Reveal delay={0.08} className="pb-card p-6 sm:p-8 flex flex-col items-center text-center">
          <h2 className="text-[22px] self-start">Your cycle</h2>
          <p className="text-whisper text-[15px] self-start mb-4">{est.state === "ok" ? "next period estimate" : "logging periods unlocks the estimate"}</p>
          <CycleRing day={cycleDay} length={cycleLength}>
            {cycleDay ? (
              <div><p className="text-[13px] text-whisper">Day</p><p className="text-[40px] font-semibold leading-none tabular-nums">{cycleDay}</p></div>
            ) : (
              <Float><Moon size={64} /></Float>
            )}
          </CycleRing>
          <p className="mt-4 font-medium">
            {est.state === "ok" ? <>Next period around {rangeLabel(est.from, est.to)}</>
              : est.state === "varies" ? "Your cycles vary, keep logging"
              : est.logged === 0 ? "Log your last period to begin" : "Log one more period to see an estimate"}
          </p>
          {est.state === "ok" && <p className="text-[14px] text-whisper mt-1">An estimate from your last cycles, not for contraception.</p>}
        </Reveal>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <Reveal><InsightCard insight={insight} /></Reveal>
        <Reveal delay={0.08} className="space-y-6"><CommunityNudge base={base} demo={demo} />{!questOpen && <ReminderCard demo={demo} dismissible />}</Reveal>
      </div>

      {periodNums && <Reveal><PeriodNumbersCard p={periodNums} /></Reveal>}
      {week && <Reveal><FirstWeekCard w={week} /></Reveal>}
      {patterns.length > 0
        ? <Reveal><PatternCards patterns={patterns} /></Reveal>
        : logs.length > 0 && <Reveal><PatternProgress {...patternProgress(logs, periods)} /></Reveal>}

      {!questOpen && !demo && <InstallCard />}

      {logs.length > 0 && (
        <div className="grid lg:grid-cols-2 gap-6">
          <Reveal><PebbleJar pebbles={jar} cycleLabel={windows(periods).current.label} /></Reveal>
          <Reveal delay={0.08}><ReadyMeter percent={ready.percent} items={ready.items} doctor={doctorName} /></Reveal>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <Reveal><div id="period" className="h-full scroll-mt-24"><PeriodCard open={openPeriod} demo={demo} /></div></Reveal>
        <Reveal delay={0.08}>
          {plan ? (
            <div className="pb-card p-6 sm:p-8 h-full">
              <h2 className="text-[22px]">Dr {plan.doctor?.full_name.replace(/^Dr\.?\s*/i, "")}</h2>
              <p className="text-whisper text-[15px]">{plan.doctor?.clinic ?? "your follow-up"}</p>
              <p className="mt-6 text-[40px] font-semibold leading-none tabular-nums">{daysToFollowUp! >= 0 ? daysToFollowUp : 0}<span className="text-[17px] font-normal text-whisper"> days to your follow-up · {shortDate(plan.follow_up_date)}</span></p>
              <p className="mt-5">
                {plan.share?.status !== "active" ? <span className="text-soon">Sharing is {plan.share?.status ?? "off"}. Your doctor can&apos;t see your logs.</span>
                  : lastReview ? <span className="inline-flex items-center gap-1.5 text-energy font-medium"><Icon icon={CheckmarkCircle02Icon} size={18} />Dr {plan.doctor?.full_name.replace(/^Dr\.?\s*/i, "")} reviewed your log · {shortDate(lastReview.reviewed_at.slice(0, 10))}</span>
                  : <span className="text-whisper">Shared. Your doctor will review it before your visit.</span>}
              </p>
              {lastReview?.note && <p className="mt-3 rounded-[16px] bg-canvas p-4 text-[15px]">&ldquo;{lastReview.note}&rdquo;</p>}
              <Link href={`${base}/patient/timeline`} className="pb-link inline-flex items-center gap-1 mt-3 min-h-11 font-medium">See your timeline<Icon icon={ArrowRight01Icon} size={18} /></Link>
            </div>
          ) : (
            <div id="connect" className="h-full scroll-mt-24"><ConnectDoctor base={base} /></div>
          )}
        </Reveal>
      </div>

      {logs.length > 0 && <Milestones list={stones} />}

      <FeedbackPrompt logCount={logs.length} demo={demo} />

      <p className="text-center"><InviteFriendLink /></p>
    </div>
  );
}
