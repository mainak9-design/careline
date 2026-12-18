import Link from "next/link";
import type { ComponentProps } from "react";
import { Alert02Icon, ArrowRight01Icon, CheckmarkCircle02Icon, LockIcon, Stethoscope02Icon } from "@hugeicons/core-free-icons";
import { Wordmark } from "@/components/Brand";
import { Icon } from "@/components/Icon";
import { Moon } from "@/components/Moon";
import { MetricPebble, METRIC_META } from "@/components/Pebble";
import { PebbleCircle, PebbleWoman } from "@/components/PebbleWoman";
import { CountUp, Enter, Float, Reveal, Scribble } from "@/components/motion";
import { getSession } from "@/lib/data";
import { METRICS } from "@/lib/types";

const PEBBLE_COPY = {
  pain: "cramps, back pain, headaches",
  flow: "from spotting to very heavy",
  mood: "low, flat, fine, great",
  energy: "drained to full",
} as const;

/** Seven women: skin tones fair to deep, different hair, ages and stages. Decorative. */
const WOMEN: { w: string; hide?: boolean; props: React.ComponentProps<typeof PebbleWoman> }[] = [
  { w: "w-[52px] sm:w-[78px] lg:w-[112px]", hide: true, props: { pose: "wave", hair: "long", hairColour: "blonde", tone: 0, dress: "energy" } },
  { w: "w-[56px] sm:w-[86px] lg:w-[124px]", props: { pose: "hold", hair: "curly", tone: 7, dress: "pain", hold: "flow" } },
  { w: "w-[58px] sm:w-[88px] lg:w-[128px]", props: { pose: "rest", hair: "scarf", scarf: "mood", tone: 3, dress: "plum" } },
  { w: "w-[66px] sm:w-[98px] lg:w-[144px]", props: { pose: "hold", hair: "bun", tone: 5, dress: "flow", hold: "energy" } },
  { w: "w-[56px] sm:w-[86px] lg:w-[122px]", props: { pose: "rest", hair: "short", hairColour: "auburn", tone: 1, dress: "mood" } },
  { w: "w-[54px] sm:w-[84px] lg:w-[120px]", hide: false, props: { pose: "wave", hair: "long", tone: 6, dress: "energy" } },
  { w: "w-[52px] sm:w-[80px] lg:w-[114px]", hide: true, props: { pose: "hold", hair: "bun", hairColour: "grey", glasses: true, tone: 4, dress: "plum", hold: "pain" } },
];
const STAGES = ["Irregular cycles", "Heavy or painful periods", "PCOS & PCOD", "Endometriosis", "After pregnancy", "Perimenopause"];

/** Clockwise round the diary: teen, young woman, midlife, later life; four skin tones. */
const JOURNEY: { label: string; pos: string; size: string; woman: ComponentProps<typeof PebbleWoman> }[] = [
  { label: "First periods", pos: "left-0 top-0 sm:-left-1 sm:-top-7", size: "w-[40px] sm:w-[50px] h-auto", woman: { pose: "wave", hair: "ponytail", hairColour: "black", scarf: "energy", tone: 4, dress: "mood" } },
  { label: "Twenties & thirties", pos: "right-0 top-0 sm:-right-1 sm:-top-7", size: "w-[46px] sm:w-[58px] h-auto", woman: { pose: "hold", hair: "long", hairColour: "auburn", tone: 1, dress: "flow", hold: "pain" } },
  { label: "Perimenopause", pos: "right-0 bottom-0 sm:-right-1 sm:-bottom-7", size: "w-[46px] sm:w-[58px] h-auto", woman: { pose: "rest", hair: "scarf", scarf: "pain", tone: 7, dress: "plum" } },
  { label: "After menopause", pos: "left-0 bottom-0 sm:-left-1 sm:-bottom-7", size: "w-[44px] sm:w-[56px] h-auto", woman: { pose: "rest", hair: "short", hairColour: "grey", glasses: true, tone: 2, dress: "energy" } },
];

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
          <Link href="/shop" className="px-4 min-h-11 inline-flex items-center text-whisper hover:text-ink transition-colors">Shop</Link>
        </nav>
        <Link href={home ?? "/login"} className="btn btn-quiet !min-h-11 text-[15px]">{home ? "Open Careline" : "Sign in"}</Link>
      </header>

      <main id="main">
        {sp.deleted === "1" && (
          <p role="status" className="mx-auto max-w-6xl px-5 sm:px-8"><span className="block rounded-[20px] bg-accent-soft p-4">Your data has been deleted and you&apos;ve been signed out.</span></p>
        )}

        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 sm:px-8 min-h-[calc(100dvh-5rem)] grid lg:grid-cols-[1.1fr_1fr] items-center gap-12 py-12 overflow-x-clip">
          <div>
            <Enter className="flex items-end justify-between gap-4 mb-8">
              <span className="flex items-center gap-1.5">{METRICS.map((m) => <MetricPebble key={m} metric={m} size={34} />)}</span>
              {/* phones: the card (and its gathering) sits below the fold, so a small trio greets here */}
              <span className="flex items-end lg:hidden -mb-1" aria-hidden="true">
                <PebbleWoman pose="wave" hair="curly" tone={7} dress="mood" className="w-[40px] h-auto" />
                <PebbleWoman pose="hold" hair="scarf" scarf="pain" tone={2} dress="plum" hold="energy" className="w-[46px] h-auto -ml-2" />
                <PebbleWoman pose="rest" hair="bun" hairColour="grey" glasses tone={5} dress="energy" className="w-[38px] h-auto -ml-2" />
              </span>
            </Enter>
            <Enter delay={0.08}>
              {/* Three set lines, sized to the column (cqi), so the break never changes and no word is left alone. */}
              <div className="[container-type:inline-size]">
                <h1 className="hero-h1 font-semibold leading-[1.06] tracking-[-0.03em]">
                  <span className="block whitespace-nowrap">A symptom diary</span>
                  <span className="block whitespace-nowrap">your gynaecologist</span>
                  <span className="relative inline-block whitespace-nowrap text-accent">actually reads.<Scribble className="absolute left-0 -bottom-2 w-full h-auto" /></span>
                </h1>
              </div>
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

          <Enter delay={0.24} className="relative justify-self-center w-full max-w-[470px] p-9 sm:p-11">
            {/* A woman's journey: four ages around one dotted line, wrapped round the diary. */}
            <p className="sr-only">Careline is for every stage: teens, women in their twenties, midlife and later life.</p>
            <div className="absolute inset-[14px] sm:inset-[18px] rounded-[44px] sm:rounded-[56px] border-[3px] border-dotted border-accent/35" aria-hidden="true" />
            {JOURNEY.map((j, i) => (
              <div key={j.label} className={`absolute z-10 flex flex-col items-center ${j.pos}`} aria-hidden="true">
                {i < 2 && <span className="hidden sm:block mb-1 rounded-full bg-surface border border-hairline px-2.5 py-0.5 text-[12px] font-medium text-whisper whitespace-nowrap shadow-sm">{j.label}</span>}
                <Float delay={i * 0.5}><PebbleWoman {...j.woman} className={j.size} /></Float>
                {i >= 2 && <span className="hidden sm:block mt-1 rounded-full bg-surface border border-hairline px-2.5 py-0.5 text-[12px] font-medium text-whisper whitespace-nowrap shadow-sm">{j.label}</span>}
              </div>
            ))}
            <Float className="absolute left-1/2 -translate-x-1/2 -top-1 sm:-top-2 z-10"><Moon size={52} /></Float>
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

        {/* Three things */}
        <section aria-labelledby="three-h" className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-24">
          <Reveal className="max-w-2xl">
            <p className="text-accent font-semibold">What Careline does</p>
            <h2 id="three-h" className="text-[36px] sm:text-[48px] leading-[1.05] mt-2">Track. Understand. Feel supported.</h2>
          </Reveal>
          <ol className="grid md:grid-cols-3 gap-4 mt-10">
            <Reveal as="li" className="pb-card p-7 flex flex-col">
              <div className="h-[120px] flex items-center gap-2" aria-hidden="true">
                {METRICS.map((m, i) => <Float key={m} delay={i * 0.3}><MetricPebble metric={m} size={46} /></Float>)}
              </div>
              <p className="text-[13px] font-semibold text-whisper mt-2">1 · Track</p>
              <h3 className="text-[22px] font-semibold mt-1">Ten seconds a day</h3>
              <p className="text-whisper mt-2">Four pebbles for pain, flow, mood and energy, plus any warning signs. Miss a day and nothing breaks.</p>
            </Reveal>
            <Reveal as="li" delay={0.08} className="pb-card p-7 flex flex-col">
              <div className="h-[120px] flex items-center" aria-hidden="true">
                <div className="w-full rounded-[16px] bg-canvas p-4 flex items-start gap-3">
                  <MetricPebble metric="pain" size={30} />
                  <div className="min-w-0">
                    <p className="font-semibold text-[15px] leading-snug">Your pain tends to peak around day 1</p>
                    <p className="text-[13px] text-accent font-medium mt-1">Why this can happen</p>
                  </div>
                </div>
              </div>
              <p className="text-[13px] font-semibold text-whisper mt-2">2 · Understand</p>
              <h3 className="text-[22px] font-semibold mt-1">Patterns, in plain words</h3>
              <p className="text-whisper mt-2">Careline spots patterns in your own logs and explains them, with short guides and trusted NHS and Mayo Clinic videos.</p>
            </Reveal>
            <Reveal as="li" delay={0.16} className="pb-card p-7 flex flex-col">
              <div className="h-[120px] flex items-end" aria-hidden="true">
                <PebbleCircle size={64} />
              </div>
              <p className="text-[13px] font-semibold text-whisper mt-2">3 · Feel supported</p>
              <h3 className="text-[22px] font-semibold mt-1">You&apos;re not on your own</h3>
              <p className="text-whisper mt-2">An anonymous, moderated community, gentle reminders, and a summary your doctor reads before you sit down.</p>
            </Reveal>
          </ol>
        </section>

        {/* Every woman */}
        <section aria-labelledby="every-h" className="mx-auto max-w-6xl px-5 sm:px-8 py-16 sm:py-24">
          <div className="relative overflow-hidden rounded-[36px] px-6 sm:px-12 pt-14 sm:pt-20 pb-10 sm:pb-14 text-center"
            style={{ background: "radial-gradient(90% 70% at 50% 0%, #fbf5f8 0%, var(--pb-accent-soft) 55%, #ecdbe5 100%)" }}>
            <Reveal className="max-w-2xl mx-auto">
              <p className="text-accent font-semibold">For every woman</p>
              <h2 id="every-h" className="text-[34px] sm:text-[52px] leading-[1.05] mt-2">Every shade, every stage, every cycle.</h2>
              <p className="text-[18px] sm:text-[19px] text-whisper mt-4">From irregular cycles to perimenopause, from PCOS to cramps that stop your day. Careline listens the same way to every woman, and keeps her story in her own words.</p>
            </Reveal>
            <div className="relative mt-12 sm:mt-14" aria-hidden="true">
              {/* soft shore they stand on */}
              <div className="absolute inset-x-[6%] bottom-0 h-8 sm:h-10 rounded-[50%] bg-[#d9bfce]/60 blur-[6px]" />
              <ul className="relative flex items-end justify-center">
                {WOMEN.map((w, i) => (
                  <li key={i} className={`${w.hide ? "hidden sm:block" : ""} -mx-1 sm:mx-0 lg:mx-1`}>
                    <Float delay={i * 0.45}>
                      <PebbleWoman {...w.props} className={`${w.w} h-auto`} />
                    </Float>
                  </li>
                ))}
              </ul>
            </div>
            <ul className="mt-9 flex flex-wrap justify-center gap-2">
              {STAGES.map((t) => <li key={t} className="rounded-full bg-white/80 px-4 py-2 text-[14px] sm:text-[15px] font-medium shadow-[0_1px_2px_rgba(28,27,26,.06)]">{t}</li>)}
            </ul>
            <p className="text-[14px] text-whisper mt-5">Careline is for women 18 and over for now. A version for teens, with a parent&apos;s consent, will come later.</p>
          </div>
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
            <div className="flex items-end gap-3 sm:gap-5" aria-hidden="true">
              <Float delay={0.6}><PebbleWoman pose="wave" hair="long" hairColour="brown" tone={1} dress="flow" className="w-[60px] sm:w-[76px] h-auto" /></Float>
              <Float><Moon size={96} /></Float>
              <Float delay={1.3}><PebbleWoman pose="hold" hair="curly" tone={6} dress="plum" hold="mood" className="w-[60px] sm:w-[76px] h-auto" /></Float>
            </div>
            <h2 className="text-[40px] sm:text-[56px] max-w-3xl">Start with today. It takes ten seconds.</h2>
            <Link href={home ?? "/login?next=/patient"} className="btn btn-primary !min-h-14 !px-8 text-[17px]">{home ? "Open Careline" : "Start tracking, free"}</Link>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-hairline">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10 flex flex-col sm:flex-row gap-4 justify-between text-[14px] text-whisper">
          <p>Careline is a symptom diary, not medical advice. In an emergency, call 112.</p>
          <p className="flex flex-wrap gap-x-4 gap-y-1"><Link href="/shop" className="pb-link">Shop</Link><Link href="/shop/sell" className="pb-link">Sell with Careline</Link><Link href="/privacy" className="pb-link">Privacy</Link><Link href="/terms" className="pb-link">Terms</Link><span>A Week 5 case-study product · synthetic data only</span></p>
        </div>
      </footer>
    </>
  );
}
