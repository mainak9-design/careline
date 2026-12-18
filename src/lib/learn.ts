import type { Metric } from "./types";

/**
 * Learn content. Plain-language education, NOT medical advice.
 * Shorts are written from NHS / ACOG / FOGSI public guidance; mark `reviewed` true only after a
 * gynaecologist has read and signed off the text.
 */

export type Visual = "moon" | "cycle" | "drops" | "ovaries" | "wave" | "years" | "pebbles" | "jar" | "share" | "calm";
export type Scene = { title: string; whisper: string; visual: Visual };
export type Short = { id: string; title: string; minutes: string; metric: Metric; reviewed: boolean; scenes: Scene[] };

export const SHORTS: Short[] = [
  {
    id: "normal-period", title: "What's a normal period?", minutes: "30 sec", metric: "flow", reviewed: false,
    scenes: [
      { visual: "cycle", title: "A cycle starts on day one of bleeding.", whisper: "For most adults it comes back every 21 to 35 days. A few days earlier or later is normal." },
      { visual: "drops", title: "Bleeding usually lasts 2 to 7 days.", whisper: "Heavier at the start, lighter towards the end." },
      { visual: "wave", title: "Hormones rise and fall each month.", whisper: "That's why energy, mood and pain can change through your cycle." },
      { visual: "calm", title: "When to see a doctor.", whisper: "Soaking a pad or tampon every 1–2 hours, bleeding longer than 7 days, bleeding between periods, or pain that stops your day." },
      { visual: "pebbles", title: "Know your own normal.", whisper: "Logging a few seconds a day shows what's usual for you, and what's changed." },
    ],
  },
  {
    id: "pcos", title: "PCOS & PCOD, simply", minutes: "30 sec", metric: "flow", reviewed: false,
    scenes: [
      { visual: "ovaries", title: "PCOS is a common hormone condition.", whisper: "In India you'll often hear PCOD too. Doctors usually mean the same thing." },
      { visual: "cycle", title: "The most common sign: irregular periods.", whisper: "Cycles that are often longer than 35 days, or periods that skip months." },
      { visual: "wave", title: "Other signs can include…", whisper: "Extra hair on the face or body, acne, thinning hair, or weight that's hard to manage. Not everyone has all of them." },
      { visual: "calm", title: "A doctor diagnoses it, not an app.", whisper: "Usually from your history, a blood test and sometimes a scan. Having 'cysts' alone doesn't mean PCOS." },
      { visual: "pebbles", title: "It can be managed.", whisper: "A record of your cycles and symptoms helps your doctor see the picture and plan care with you." },
    ],
  },
  {
    id: "pain", title: "Period pain isn't always 'just normal'", minutes: "25 sec", metric: "pain", reviewed: false,
    scenes: [
      { visual: "moon", title: "Some cramping is common.", whisper: "A warm compress, gentle movement and simple pain relief often help." },
      { visual: "wave", title: "But pain that stops your life is worth checking.", whisper: "Missing school or work, pain that relief doesn't touch, pain during sex or when you pee or poo." },
      { visual: "calm", title: "It can be a sign of endometriosis.", whisper: "Many women wait years for a diagnosis. Writing down your pain helps you be heard sooner." },
      { visual: "pebbles", title: "Rate it, day by day.", whisper: "Pain from 0 to 10 each day turns 'it hurts a lot' into something your doctor can act on." },
    ],
  },
  {
    id: "changing-body", title: "Your changing body", minutes: "30 sec", metric: "energy", reviewed: false,
    scenes: [
      { visual: "years", title: "Cycles change through life.", whisper: "After puberty, after pregnancy, with stress, and in the years before menopause." },
      { visual: "wave", title: "Perimenopause often starts in your 40s.", whisper: "Periods can get closer, further apart, heavier or lighter. Hot flushes, poor sleep and mood changes are common." },
      { visual: "moon", title: "Menopause is one year without a period.", whisper: "Most women in India reach it in their late 40s or early 50s." },
      { visual: "calm", title: "Always check bleeding after menopause.", whisper: "Any bleeding a year or more after your last period should be seen by a doctor." },
      { visual: "pebbles", title: "Track what changes.", whisper: "Energy and mood logs help you and your doctor decide what helps." },
    ],
  },
  {
    id: "careline", title: "How Careline helps", minutes: "25 sec", metric: "mood", reviewed: true,
    scenes: [
      { visual: "pebbles", title: "Four pebbles, ten seconds.", whisper: "Pain, flow, mood and energy. Tap only what matters today." },
      { visual: "jar", title: "Your jar fills as you go.", whisper: "Miss a day and nothing breaks. Every check-in counts." },
      { visual: "cycle", title: "Patterns show up on their own.", whisper: "Like pain that peaks on day 2, or energy that dips the week before your period." },
      { visual: "share", title: "Share a clear summary.", whisper: "Download a PDF or share with your doctor. Pause or stop any time." },
    ],
  },
];

/** Trusted public videos (NHS and Mayo Clinic channels), checked embeddable on 18 Dec 2026. */
export type Video = { id: string; title: string; source: string; topic: string; metric: Metric };
export const VIDEOS: Video[] = [
  { id: "sogxysm5hWE", title: "Heavy periods: signs and treatment", source: "NHS", topic: "Periods", metric: "flow" },
  { id: "ABi1ncHorBY", title: "What is endometriosis? Symptoms and treatment", source: "NHS", topic: "Period pain", metric: "pain" },
  { id: "uu0EKzRBvg4", title: "Endometriosis explained", source: "Mayo Clinic", topic: "Period pain", metric: "pain" },
  { id: "uBsP9XUhIYg", title: "Understanding polycystic ovary syndrome", source: "NHS South East London", topic: "PCOS", metric: "flow" },
  { id: "f0G3397l32o", title: "Demystifying polycystic ovary syndrome", source: "Mayo Clinic", topic: "PCOS", metric: "flow" },
  { id: "wsbxMm1aDM0", title: "Perimenopause and menopause", source: "Mayo Clinic", topic: "Changing body", metric: "energy" },
  { id: "eRzYfnKjqzg", title: "Help with hot flashes", source: "Mayo Clinic", topic: "Changing body", metric: "energy" },
  { id: "k-FxySlqK8Y", title: "Does menopause cause brain fog?", source: "Mayo Clinic", topic: "Changing body", metric: "mood" },
];
