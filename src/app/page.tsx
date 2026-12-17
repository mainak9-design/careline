import Link from "next/link";
import { Alert02Icon, ArrowRight01Icon, CheckmarkCircle02Icon, LockIcon, Stethoscope02Icon } from "@hugeicons/core-free-icons";
import { Wordmark } from "@/components/Brand";
import { Icon } from "@/components/Icon";
import { Moon } from "@/components/Moon";
import { MetricPebble, METRIC_META } from "@/components/Pebble";
import { CountUp, Enter, Float, Reveal, Scribble } from "@/components/motion";
import { getSession } from "@/lib/data";
import { METRICS } from "@/lib/types";

const PEBBLE_COPY = {
  pain: "cramps, back pain, headaches",
  flow: "from spotting to very heavy",
  mood: "low, flat, fine, great",
  energy: "drained to full",
} as const;

export default async function Landing(props: PageProps<"/">) {
  const sp = await props.searchParams;
  const { profile } = await getSession();
  const home = profile ? (profile.role === "doctor" ? "/doctor" : "/patient") : null;

  return (
    <>
      <header className="mx-auto max-w-6xl px-5 sm:px-8 h-20 flex items-center justify-between">
        <Wordmark />
        <nav aria-label="Main" className="hidden md:flex items-center gap-1 text-[15px]">
          <a href="#how" className="px-4 min-h-11 inline-flex items-center text-whisper hover:text-ink transition-colors">How it works</a>
          <a href="#doctors" className="px-4 min-h-11 inline-flex items-center text-whisper hover:text-ink transition-colors">For doctors</a>
          <a href="#privacy" className="px-4 min-h-11 inline-flex items-center text-whisper hover:text-ink transition-colors">Privacy</a>
        </nav>
        <Link href={home ?? "/login"} className="btn btn-quiet !min-h-11 text-[15px]">{home ? "Open Careline" : "Sign in"}</Link>
      </header>

      <main id="main">
        {sp.deleted === "1" && (
          <p role="status" className="mx-auto max-w-6xl px-5 sm:px-8"><span className="block rounded-[20px] bg-accent-soft p-4">Your data has been deleted and you&apos;ve been signed out.</span></p>
        )}

        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 sm:px-8 min-h-[calc(100dvh-5rem)] grid lg:grid-cols-[1.1fr_1fr] items-center gap-12 py-12">
          <div>
            <Enter className="flex items-center gap-1.5 mb-8">
              {METRICS.map((m) => <MetricPebble key={m} metric={m} size={34} />)}
            </Enter>
            <Enter delay={0.08}>
              <h1 className="text-[44px] sm:text-[60px] lg:text-[68px] leading-[1.04]">
                A symptom diary your gynaecologist{" "}
                <span className="relative inline-block whitespace-nowrap">actually reads.<Scribble className="absolute left-0 -bottom-2 w-full h-auto" /></span>
              </h1>
            </Enter>
            <Enter delay={0.16}>
              <p className="text-[19px] text-whisper mt-7 max-w-xl">
                When your doctor says &ldquo;track it and come back in three months&rdquo;, Careline makes it about ten seconds a day. Before the visit, she gets a one-screen summary of what changed.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 mt-9">
                <Link href={home ?? "/login?next=/patient"} className="btn btn-primary !min-h-14 !px-7 text-[17px]">{home ? "Open Careline" : "Start tracking, free"}</Link>
                <Link href={home ?? "/login?next=/doctor"} className="pb-link inline-flex items-center gap-2 min-h-14 px-2 text-[17px] text-whisper hover:text-ink"><Icon icon={Stethoscope02Icon} size={20} />I&apos;m a doctor</Link>
              </div>
            </Enter>
          </div>

          <Enter delay={0.24} className="relative justify-self-center w-full max-w-[400px]">
            <Float className="absolute -top-10 -right-4 sm:-right-10 z-10"><Moon size={92} /></Float>
            <div className="pb-card p-6 sm:p-7" aria-label="Example of the Careline log screen" role="img">
              <p className="text-[13px] text-whisper">Example</p>
              <p className="text-[22px] font-semibold mt-1">How do you feel?</p>
              <p className="text-[15px] text-whisper">tap a pebble, then slide</p>
              <div className="grid grid-cols-4 gap-2 my-6">
                {METRICS.map((m, i) => (
                  <div key={m} className={`flex flex-col items-center gap-2 rounded-[18px] py-3 ${i < 2 ? "bg-accent-soft ring-2 ring-accent" : ""}`}>
                    <MetricPebble metric={m} size={44} />
                    <span className="text-[13px] font-medium">{METRIC_META[m].label}</span>
                  </div>
                ))}
              </div>
              {[["Pain", 6], ["Flow", 4]].map(([k, v]) => (
                <div key={k} className="mb-4">
                  <div className="flex justify-between text-[15px]"><span className="font-medium">{k}</span><span className="font-semibold tabular-nums">{v} / 10</span></div>
                  <div className="h-2 rounded-full bg-hairline mt-2"><div className="h-2 rounded-full bg-accent" style={{ width: `${Number(v) * 10}%` }} /></div>
                </div>
              ))}
              <div className="btn btn-primary w-full mt-2 pointer-events-none">Save</div>
            </div>
          </Enter>
        </section>

        {/* Four pebbles */}
        <section id="how" className="mx-auto max-w-6xl px-5 sm:px-8 py-24 sm:py-32">
          <Reveal className="max-w-2xl">
            <h2 className="text-[36px] sm:text-[48px]">Four pebbles, ten seconds a day.</h2>
            <p className="text-[19px] text-whisper mt-4">Tap the ones that matter today and slide from 0 to 10. Each day you check in drops a pebble in your jar. Miss a day and nothing breaks: there are no streaks to lose.</p>
          </Reveal>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-14">
            {METRICS.map((m, i) => (
              <Reveal as="li" key={m} delay={i * 0.07} className="pb-card p-7">
                <MetricPebble metric={m} size={64} />
                <p className="mt-6 text-[20px] font-semibold">{METRIC_META[m].label}</p>
                <p className="text-whisper">{PEBBLE_COPY[m]}</p>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* This cycle vs last */}
        <section className="mx-auto max-w-6xl px-5 sm:px-8 py-24 sm:py-32 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <h2 className="text-[36px] sm:text-[48px]">See whether this cycle was better or worse.</h2>
            <p className="text-[19px] text-whisper mt-4">Careline compares this cycle with the last in plain numbers. It estimates your next period once you&apos;ve logged two. It never tells you what&apos;s &ldquo;normal&rdquo;; that&apos;s a conversation for your doctor.</p>
          </Reveal>
          <Reveal delay={0.1} className="pb-card p-7" >
            <p className="text-[13px] text-whisper">Example</p>
            <p className="text-[20px] font-semibold mt-1">This cycle vs last cycle</p>
            <ul className="grid grid-cols-2 gap-3 mt-6">
              {([["pain", 5.2, "1.4 lower than before"], ["flow", 4.1, "about the same as before"], ["mood", 6.3, "0.8 higher than before"], ["energy", 5.8, "about the same as before"]] as const).map(([m, v, w]) => (
                <li key={m} className="rounded-[18px] bg-canvas p-4">
                  <div className="flex items-center gap-2"><MetricPebble metric={m} size={28} /><span className="text-[15px] text-whisper">{METRIC_META[m].label}</span></div>
                  <p className="text-[30px] font-semibold tabular-nums mt-2 leading-none"><CountUp to={v} decimals={1} /><span className="text-[14px] font-normal text-whisper"> / 10</span></p>
                  <p className="text-[14px] mt-1.5">{w}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        {/* For doctors */}
        <section id="doctors" className="bg-ink text-white">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 py-24 sm:py-32 grid lg:grid-cols-2 gap-12 items-center">
            <Reveal>
              <p className="text-white/60 font-medium">For gynaecologists</p>
              <h2 className="text-[36px] sm:text-[48px] mt-2">The history, before she sits down.</h2>
              <p className="text-[19px] text-white/70 mt-4">Create a follow-up plan in a minute and send the invite on WhatsApp. Before the visit, open one screen: warning signs first, then how this cycle compares, then day by day. Mark it reviewed and she sees it.</p>
              <Link href={home ?? "/login?next=/doctor"} className="btn mt-9 bg-white text-ink hover:bg-white/90">Create a follow-up plan<Icon icon={ArrowRight01Icon} size={18} /></Link>
            </Reveal>
            <Reveal delay={0.1} className="rounded-[28px] bg-white text-ink p-7 shadow-2xl">
              <p className="text-[13px] text-whisper">Example</p>
              <p className="text-[24px] font-semibold mt-1">Ananya</p>
              <p className="text-[15px] text-whisper">follow-up 12 Mar · 4 days away</p>
              <div className="grid grid-cols-3 gap-2 mt-6">
                {[["Days logged", 61], ["Periods", 3], ["Signs", 1]].map(([k, v]) => (
                  <div key={k} className="rounded-[16px] bg-canvas p-3"><p className="text-[13px] text-whisper">{k}</p><p className="text-[26px] font-semibold tabular-nums"><CountUp to={Number(v)} /></p></div>
                ))}
              </div>
              <div className="mt-4 rounded-[16px] bg-soon-soft border border-soon/25 p-4 flex gap-3">
                <span className="text-soon"><Icon icon={Alert02Icon} size={22} /></span>
                <p className="text-[15px]"><span className="font-semibold">Pain 8/10 or higher on 2 days</span><br />Contact your doctor if usual pain relief isn&apos;t helping.</p>
              </div>
              <p className="inline-flex items-center gap-1.5 text-energy font-medium mt-5"><Icon icon={CheckmarkCircle02Icon} size={18} />Reviewed</p>
            </Reveal>
          </div>
        </section>

        {/* Warning signs: calm zone, no motion */}
        <section className="mx-auto max-w-6xl px-5 sm:px-8 py-24 sm:py-32 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-[36px] sm:text-[48px]">When something needs a doctor, it says so plainly.</h2>
            <p className="text-[19px] text-whisper mt-4">If you log a warning sign, like soaking through a pad every hour or bleeding between periods, Careline tells you what to do next and flags it for your doctor. It never diagnoses, and never says it&apos;s nothing.</p>
          </div>
          <div className="rounded-[20px] border border-urgent/30 bg-urgent-soft p-6 flex gap-4">
            <span className="text-urgent"><Icon icon={Alert02Icon} size={26} /></span>
            <div>
              <p className="font-semibold">Feeling very unwell, fainting or sudden severe pain?</p>
              <p className="mt-1">Seek urgent care now. Call 112 or go to the nearest emergency department.</p>
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section id="privacy" className="mx-auto max-w-6xl px-5 sm:px-8 py-24 sm:py-32">
          <Reveal className="pb-card p-8 sm:p-12 grid lg:grid-cols-[auto_1fr] gap-8 items-start">
            <span className="grid place-items-center size-16 rounded-[20px] bg-accent-soft text-accent"><Icon icon={LockIcon} size={30} /></span>
            <div>
              <h2 className="text-[32px] sm:text-[40px]">You decide who sees it.</h2>
              <p className="text-[19px] text-whisper mt-4 max-w-3xl">Joining your doctor doesn&apos;t share anything by itself. You switch sharing on, and you can pause or stop it any time. Download everything, or delete it, from one screen. No health details ever go into notifications or analytics.</p>
            </div>
          </Reveal>
        </section>

        {/* Close */}
        <section className="mx-auto max-w-6xl px-5 sm:px-8 py-24 sm:py-36 text-center">
          <Reveal className="grid place-items-center gap-6">
            <Float><Moon size={96} /></Float>
            <h2 className="text-[40px] sm:text-[56px] max-w-3xl">Start with today. It takes ten seconds.</h2>
            <Link href={home ?? "/login?next=/patient"} className="btn btn-primary !min-h-14 !px-8 text-[17px]">{home ? "Open Careline" : "Start tracking, free"}</Link>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-hairline">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10 flex flex-col sm:flex-row gap-4 justify-between text-[14px] text-whisper">
          <p>Careline is a symptom diary, not medical advice. In an emergency, call 112.</p>
          <p>A Week 5 case-study product · synthetic data only</p>
        </div>
      </footer>
    </>
  );
}
