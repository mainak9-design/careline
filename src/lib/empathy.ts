import type { Metric, Sign } from "./types";

import type { MoonMood } from "@/components/Moon";
export type { MoonMood };
export type Response = { mood: MoonMood; line: string } | null;

// Pick a line deterministically from the date so it varies day to day but never flickers.
const pickFor = (seed: string, lines: string[]) => lines[[...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % lines.length];

/**
 * How the moon responds to a log. It reacts to how she feels, never praises a low symptom score,
 * and says nothing playful when a warning sign was logged (that screen is a calm zone).
 */
export function respondTo(values: Partial<Record<Metric, number | null>>, signs: Sign[], date: string, doctor?: string | null): Response {
  if (signs.includes("unwell") || signs.includes("soaking")) return null;
  const { pain, mood, energy } = values;
  const forDoc = doctor ? ` It's in your log for Dr ${doctor}.` : " It's in your log now.";

  if (typeof pain === "number" && pain >= 7)
    return { mood: "soft", line: pickFor(date, [
      `Pain at ${pain} is a lot to carry. Rest if you can.${forDoc}`,
      `That sounds like a hard day. Be gentle with yourself.${forDoc}`,
      `I'm sorry today hurts. You did the hard part by writing it down.`,
    ]) };
  if (typeof mood === "number" && mood <= 3)
    return { mood: "soft", line: pickFor(date, [
      "Low days count too. Thank you for telling me about this one.",
      "Heavy days are part of the story. You don't have to carry them alone.",
      `That sounds tough. Small things count today: water, rest, someone kind.`,
    ]) };
  if (typeof energy === "number" && energy <= 2)
    return { mood: "soft", line: pickFor(date, [
      "Running on empty today. That's worth knowing, and now it's written down.",
      "A drained day. Go slowly if you can.",
    ]) };
  if ((mood ?? 0) >= 7 && (energy ?? 0) >= 6 && (pain ?? 0) <= 3)
    return { mood: "glad", line: pickFor(date, [
      "A lighter day. I'm glad.",
      "Today sounds gentler. Enjoy it.",
      "Glad today feels a little easier.",
    ]) };
  return { mood: "calm", line: pickFor(date, [
    "Logged. One more day of your story, written down.",
    "Thank you for checking in with yourself today.",
    "Another pebble for your jar. That's how the picture builds.",
  ]) };
}
