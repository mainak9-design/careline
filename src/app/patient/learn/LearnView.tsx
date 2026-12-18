"use client";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { ArrowRight01Icon, PlayIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/Icon";
import { Float, Reveal } from "@/components/motion";
import { PebbleGuide } from "@/components/Engage";
import { PebbleWoman } from "@/components/PebbleWoman";
import { ProductArt } from "@/components/ProductArt";
import { MetricPebble } from "@/components/Pebble";
import { ShortPlayer } from "@/components/ShortPlayer";
import { track } from "@/lib/analytics";
import { SHORTS, VIDEOS, type Short } from "@/lib/learn";

const TOPICS = ["All", ...Array.from(new Set(VIDEOS.map((v) => v.topic)))];

export function LearnView({ base = "" }: { base?: string }) {
  const [open, setOpen] = useState<Short | null>(null);
  const [topic, setTopic] = useState("All");
  const [playing, setPlaying] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const videos = VIDEOS.filter((v) => topic === "All" || v.topic === topic);

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-6">
        <div>
          <h1 className="text-[34px] sm:text-[44px]">Learn</h1>
          <p className="text-whisper text-[17px] mt-1">Short, plain answers about periods, PCOS and your changing body.</p>
        </div>
        <Float className="shrink-0"><PebbleWoman size={68} pose="wave" hair="curly" tone={6} dress="mood" /></Float>
      </div>

      <section aria-labelledby="shorts-h">
        <h2 id="shorts-h" className="text-[22px] mb-3">Shorts</h2>
        <ul className="flex gap-3 overflow-x-auto snap-x snap-mandatory -mx-5 px-5 sm:mx-0 sm:px-0 pb-2 [scrollbar-width:none]">
          {SHORTS.map((s, i) => (
            <li key={s.id} className="snap-start shrink-0">
              <motion.button onClick={() => setOpen(s)} whileHover={reduce ? undefined : { y: -3 }} whileTap={{ scale: 0.97 }}
                className="relative w-[164px] h-[248px] rounded-[24px] overflow-hidden text-left text-white p-4 flex flex-col justify-end"
                style={{ background: "radial-gradient(120% 90% at 50% 0%, #5a2a4d 0%, #2b1628 70%)" }}
                initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <span className="absolute top-4 left-4"><MetricPebble metric={s.metric} size={46} /></span>
                <span className="absolute top-4 right-4 grid place-items-center size-9 rounded-full bg-white/15"><Icon icon={PlayIcon} size={16} /></span>
                <span className="text-[17px] font-semibold leading-snug">{s.title}</span>
                <span className="text-[13px] text-white/70 mt-1">{s.minutes}{s.reviewed ? "" : " · review pending"}</span>
              </motion.button>
            </li>
          ))}
        </ul>
      </section>

      <PebbleGuide />

      <Link href={`${base}/patient/learn/shop`} className="group pb-card p-5 sm:p-6 flex items-center gap-4 sm:gap-6 transition-transform hover:-translate-y-0.5">
        <span className="flex -space-x-5 shrink-0" aria-hidden="true">
          <ProductArt kind="bag" size={64} /><ProductArt kind="cup" size={58} />
        </span>
        <span className="min-w-0">
          <span className="block text-[13px] font-semibold text-accent">New · Careline Shop</span>
          <span className="block text-[20px] font-semibold leading-snug">Things that help on hard days</span>
          <span className="block text-[15px] text-whisper">Heat, TENS, cups and period underwear. Every vendor verified, every product tested.</span>
        </span>
        <Icon icon={ArrowRight01Icon} size={22} className="ml-auto shrink-0 text-whisper group-hover:text-ink transition-colors" />
      </Link>

      <section aria-labelledby="videos-h">
        <div className="flex items-end justify-between gap-4 flex-wrap mb-3">
          <div>
            <h2 id="videos-h" className="text-[22px]">From trusted sources</h2>
            <p className="text-whisper text-[15px]">Videos from the NHS and Mayo Clinic.</p>
          </div>
          <div className="flex gap-1.5 flex-wrap" role="group" aria-label="Filter by topic">
            {TOPICS.map((t) => (
              <button key={t} onClick={() => setTopic(t)} aria-pressed={topic === t}
                className={`min-h-10 px-3.5 rounded-full text-[14px] font-medium border transition-colors ${topic === t ? "bg-accent text-white border-accent" : "bg-surface border-hairline text-ink hover:border-[#d6d0c9]"}`}>{t}</button>
            ))}
          </div>
        </div>
        <ul className="grid sm:grid-cols-2 gap-4">
          <AnimatePresence initial={false}>
            {videos.map((v) => (
              <motion.li key={v.id} layout={!reduce} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pb-card overflow-hidden !p-0">
                <div className="relative aspect-video bg-[#241321]">
                  {playing === v.id ? (
                    <iframe className="absolute inset-0 size-full" src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1`}
                      title={v.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                  ) : (
                    <button onClick={() => { setPlaying(v.id); track("video_played", { video: v.id }); }} className="group absolute inset-0" aria-label={`Play: ${v.title}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" loading="lazy" />
                      <span className="absolute inset-0 grid place-items-center bg-black/15">
                        <span className="grid place-items-center size-14 rounded-full bg-white/95 text-accent shadow-lg transition-transform group-hover:scale-105"><Icon icon={PlayIcon} size={24} /></span>
                      </span>
                    </button>
                  )}
                </div>
                <div className="p-4 flex items-start gap-3">
                  <MetricPebble metric={v.metric} size={28} />
                  <div>
                    <p className="font-medium leading-snug">{v.title}</p>
                    <p className="text-[14px] text-whisper">{v.source} · {v.topic}</p>
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>

      <Reveal as="section" className="pb-card p-6 sm:p-8">
        <h2 className="text-[22px]">Real stories, coming soon</h2>
        <p className="text-whisper mt-1 max-w-prose">We&apos;re collecting short videos from women living with PCOS, endometriosis and perimenopause. We&apos;ll only share a story with the person&apos;s written consent.</p>
      </Reveal>

      <p className="text-[13px] text-whisper">General information to help you talk with your doctor. It isn&apos;t medical advice and doesn&apos;t replace a consultation. In an emergency call 112.</p>
      <AnimatePresence>{open && <ShortPlayer key={open.id} short={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </div>
  );
}
