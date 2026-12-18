import type { Extra, Metric, Relief, Sign } from "./types";

/**
 * Turns a spoken (or typed) sentence into a draft log. Fixed rules, no AI.
 * Nothing is saved from here: the log sheet fills in and she checks before saving.
 * e.g. "pain seven, heavy flow, two clots, mood low, tired, took a painkiller, it helped a bit"
 */
export type Heard = {
  values: Partial<Record<Metric, number>>;
  pads?: number;
  clots?: boolean;
  relief?: Relief;
  extras: Extra[];
  signs: Sign[];
};

const WORDS: Record<string, number> = {
  zero: 0, nil: 0, none: 0, one: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20,
};

/** Digits and number words, as tokens. "for"/"to" only count right after a metric name. */
function tokens(text: string) {
  return text.toLowerCase().replace(/(\d+)\s*\/\s*10\b/g, "$1").replace(/out of (10|ten)/g, " ").replace(/[,.;!?]/g, " | ").replace(/[^a-z0-9\s'|]/g, " ").split(/\s+/).filter(Boolean);
}
const asNum = (t: string, loose: boolean) => (/^\d{1,2}$/.test(t) ? Number(t) : t in WORDS && (loose || !["to", "too", "for"].includes(t)) ? WORDS[t] : null);

/** A number followed by one of these is a count of something else ("two clots"), not a score. */
const COUNTED = new Set(["clot", "clots", "pad", "pads", "changes", "tampon", "tampons", "times", "days", "hours", "hour", "tablets", "tablet"]);
const STOP = new Set(["|", "and", "but", "with"]);

const NAMES: Record<Metric, string[]> = {
  pain: ["pain", "cramps", "cramp", "cramping", "ache"],
  flow: ["flow", "bleeding", "period"],
  mood: ["mood"],
  energy: ["energy"],
};

/** Words that set a score when no number is said. Checked longest first. */
const PHRASES: [Metric, RegExp, number][] = [
  ["pain", /\bno (pain|cramps?)\b|\bpain free\b/, 0],
  ["pain", /\b(unbearable|worst|terrible|severe|very bad) (pain|cramps?)\b|\b(pain|cramps?) (is |are |was |were )?(unbearable|terrible|severe|very bad)\b/, 8],
  ["pain", /\b(bad|strong) (pain|cramps?)\b/, 7],
  ["pain", /\b(mild|slight|little|a bit of) (pain|cramps?)\b|\b(pain|cramps?) (is |was )?mild\b/, 3],
  ["flow", /\bno (bleeding|flow|period)\b/, 0],
  ["flow", /\bspotting\b/, 1],
  ["flow", /\bvery heavy\b/, 9],
  ["flow", /\bheavy (flow|bleeding|period|day)\b|\b(flow|bleeding|period) (is |was )?heavy\b|\bheavy\b/, 7],
  ["flow", /\b(medium|moderate|normal) (flow|bleeding|period)\b|\b(flow|bleeding) (is |was )?(medium|moderate|normal)\b/, 5],
  ["flow", /\blight (flow|bleeding|period)\b|\b(flow|bleeding) (is |was )?light\b/, 3],
  ["mood", /\b(very low|awful|terrible|depressed|hopeless)\b( mood)?/, 2],
  ["mood", /\b(mood (is |was )?(low|down|bad)|low mood|feeling (low|down|sad)|sad|irritable|anxious|teary|crying)\b/, 3],
  ["mood", /\bmood (is |was )?(okay|ok|fine|alright)\b/, 5],
  ["mood", /\b(mood (is |was )?(good|happy)|good mood|happy)\b/, 8],
  ["mood", /\bmood (is |was )?great\b|\bgreat mood\b/, 9],
  ["energy", /\b(exhausted|drained|no energy|wiped out)\b/, 2],
  ["energy", /\b(tired|fatigued|sleepy|low energy|weak)\b/, 3],
  ["energy", /\benergy (is |was )?(okay|ok|fine)\b/, 5],
  ["energy", /\b(energetic|full of energy|good energy|energy (is |was )?good)\b/, 8],
];

const EXTRA_RULES: [Extra, RegExp][] = [
  ["acne", /\b(acne|pimples?|breakouts?)\b/],
  ["hair_growth", /\b(extra|facial|more) hair\b|\bhair growth\b/],
  ["hair_thinning", /\bhair (fall|loss|thinning)\b|\b(losing|thinning) hair\b/],
  ["bloating", /\bbloat(ed|ing)?\b/],
  ["headache", /\b(headache|migraine)\b/],
  ["poor_sleep", /\b(poor sleep|slept badly|couldn'?t sleep|could not sleep|insomnia|bad sleep|didn'?t sleep)\b/],
];

export function parseSpeech(input: string): Heard {
  const text = " " + input.toLowerCase().replace(/[’]/g, "'") + " ";
  const toks = tokens(input);
  const out: Heard = { values: {}, extras: [], signs: [] };

  // 1) "pain seven", "pain is 7", "mood about four", "seven pain"
  for (const m of Object.keys(NAMES) as Metric[]) {
    for (let i = 0; i < toks.length; i++) {
      if (!NAMES[m].includes(toks[i]) || out.values[m] !== undefined) continue;
      for (let j = i + 1; j <= i + 3 && j < toks.length; j++) {
        if (STOP.has(toks[j])) break;
        const n = asNum(toks[j], j === i + 1);
        if (n !== null) { if (n <= 10 && !COUNTED.has(toks[j + 1] ?? "")) out.values[m] = n; break; }
        if (Object.values(NAMES).flat().includes(toks[j])) break;
      }
      if (out.values[m] === undefined && i > 0 && !STOP.has(toks[i - 1])) {
        const n = asNum(toks[i - 1], false);
        if (n !== null && n <= 10) out.values[m] = n;
      }
    }
  }

  // 2) Words, when no number was said for that pebble.
  for (const [m, re, v] of PHRASES) {
    if (out.values[m] !== undefined) continue;
    const hit = text.match(re);
    if (hit && !/\bnot $/.test(text.slice(0, hit.index))) out.values[m] = v;
  }
  if (out.values.pain === undefined && /\b(cramps?|cramping)\b/.test(text) && !/\bno cramps?\b/.test(text)) out.values.pain = 5;

  // 3) Period details
  const pads = text.match(/\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty) (pads?|pad changes|changes|tampons?|times? changed)\b/);
  if (pads) out.pads = /^\d/.test(pads[1]) ? Number(pads[1]) : WORDS[pads[1]];
  if (/\bno (big |large )?clots?\b/.test(text)) out.clots = false;
  else if (/\bclots?\b/.test(text)) out.clots = true;

  if (/\b(didn'?t|did not|no) (take )?(any )?(pain ?killers?|pain relief|tablets?|medicine)\b/.test(text)) out.relief = "none";
  else if (/\b(pain ?killers?|pain relief|tablets?|medicine|meftal|ibuprofen|paracetamol|crocin|combiflam|it)\b[^.]{0,30}\b(didn'?t|did not|does not|doesn'?t) (help|work)\b|\bno relief\b/.test(text)) out.relief = "no";
  else if (/\bhelped (a bit|a little|slightly|somewhat|partly)\b|\b(a bit|a little) better\b/.test(text)) out.relief = "some";
  else if (/\b(helped|worked|it helps|relief)\b/.test(text) && /\b(pain ?killers?|pain relief|tablets?|medicine|meftal|ibuprofen|paracetamol|crocin|combiflam)\b/.test(text)) out.relief = "helped";

  for (const [x, re] of EXTRA_RULES) if (re.test(text)) out.extras.push(x);

  // 4) Warning signs: pre-ticked so she sees them, never saved without her tap.
  if (/\bsoak(ing|ed)?\b/.test(text)) out.signs.push("soaking");
  if (/\bbleeding (between periods|after sex)\b|\bafter sex\b/.test(text)) out.signs.push("between");
  if (/\b(fainted|fainting|passed out|dizzy|dizziness|very unwell)\b/.test(text)) out.signs.push("unwell");

  return out;
}

/** "pain 7 · flow 7 · 2 changes · clots": what was understood, for her to check. */
export function heardSummary(h: Heard, labels: Record<Metric, string>) {
  const parts: string[] = [];
  for (const m of Object.keys(h.values) as Metric[]) parts.push(`${labels[m]} ${h.values[m]}`);
  if (h.pads !== undefined) parts.push(`${h.pads} changes`);
  if (h.clots !== undefined) parts.push(h.clots ? "clots" : "no clots");
  if (h.relief) parts.push({ none: "no pain relief", helped: "pain relief helped", some: "pain relief helped a little", no: "pain relief didn't help" }[h.relief]);
  if (h.extras.length) parts.push(h.extras.map((x) => x.replace("_", " ")).join(", "));
  if (h.signs.length) parts.push("a warning sign to check");
  return parts.join(" · ");
}
