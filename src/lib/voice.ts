import type { Extra, Metric, Relief, Sign } from "./types";

/**
 * Turns a spoken (or typed) sentence into a draft log. Fixed rules, no AI, nothing guessed:
 * - a number she says sets that pebble ("pain seven" → 7);
 * - a feeling with no number ("tired", "heavy flow", "feeling low") is asked as a follow-up;
 * - each part of the sentence is matched to one or more reasons (pebbles, period details,
 *   pain relief, extra signs, warning signs); a part that matches nothing goes to her note.
 * Nothing is saved from here: the log sheet fills in and she checks before saving.
 */
export type Heard = {
  /** Numbers she said, plus "no pain" / "no bleeding" as 0. */
  values: Partial<Record<Metric, number>>;
  /** Mentioned without a number: ask her, in this order. */
  ask: Metric[];
  pads?: number;
  clots?: boolean;
  relief?: Relief;
  extras: Extra[];
  signs: Sign[];
  /** Her own words for parts that match no reason (or add detail, like where it hurts). */
  note: string[];
};

const METRICS: Metric[] = ["pain", "flow", "mood", "energy"];

const WORDS: Record<string, number> = {
  zero: 0, nil: 0, none: 0, one: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20,
};
const HOMOPHONES = new Set(["to", "too", "for"]);
const asNum = (t: string, loose: boolean) =>
  /^\d{1,2}$/.test(t) ? Number(t) : t in WORDS && (loose || !HOMOPHONES.has(t)) ? WORDS[t] : null;

/** A number followed by one of these counts something else ("two clots"); it is not a score. */
const COUNTED = new Set(["clot", "clots", "pad", "pads", "changes", "change", "tampon", "tampons", "cups", "times", "days", "day", "hours", "hour", "tablets", "tablet", "pills", "pill"]);

const MED = "pain ?killers?|pain relief|tablets?|pills?|medicines?|meds|meftal|ibuprofen|paracetamol|crocin|combiflam|dolo|brufen";
const MED_RE = new RegExp(`\\b(${MED})\\b`);
const MED_ALL = new RegExp(`\\b(${MED})\\b`, "g");

/** Words that name each pebble. Mood words count only when nothing else in that part matched. */
const NAME: Record<Metric, RegExp> = {
  pain: /\b(pain|pains|painful|cramps?|cramping|aches?|aching|hurts?|hurting|sore)\b/,
  flow: /\b(flow|bleeding|bleed|period|periods|spotting|heavy)\b/,
  energy: /\b(energy|energetic|tired|tiredness|exhausted|exhaustion|drained|weak|weakness|fatigue|fatigued|sleepy|lethargic|worn out|wiped out)\b/,
  mood: /\b(mood|moody)\b/,
};
const MOOD_WORDS = /\b(sad|low|down|anxious|anxiety|irritable|irritated|stressed|upset|teary|tearful|crying|depressed|angry|cranky|emotional|happy|cheerful|calm|okay|ok|fine|good|great|bad|awful|terrible|lonely|overwhelmed|better|worse)\b/;

const EXTRA_RULES: [Extra, RegExp][] = [
  ["acne", /\b(acne|pimples?|breakouts?)\b/],
  ["hair_growth", /\b(extra|facial|chin|more) hair\b|\bhair growth\b/],
  ["hair_thinning", /\bhair (fall|falling|loss|thinning)\b|\b(losing|thinning) hair\b/],
  ["bloating", /\bbloat(ed|ing)?\b/],
  ["headache", /\b(headache|head ache|migraine)\b/],
  ["poor_sleep", /\b(poor sleep|slept badly|slept poorly|couldn'?t sleep|could not sleep|can'?t sleep|insomnia|bad sleep|didn'?t sleep|no sleep|sleepless)\b/],
];

/** Where it hurts is detail the pain pebble can't hold: keep those words in her note too. */
const PLACE = /\b(back|legs?|thighs?|stomach|belly|tummy|pelvis|pelvic|breasts?|chest|side|hips?|joints?)\b/;

const FILLER = new Set(("today i i'm im am have has had feel feeling felt feels it it's its is was a an the my me bit little um uh so very " +
  "really quite also just now still kind of like some been this morning evening night yesterday yes ok hello hi that's all thanks thank you " +
  "much more than usual lot lots pretty again since got getting").split(" "));

const tokens = (text: string) => text.replace(/[^a-z0-9\s']/g, " ").split(/\s+/).filter(Boolean);
const scoreText = (s: string) => s.toLowerCase().replace(/[’]/g, "'").replace(/(\d+)\s*\/\s*10\b/g, "$1").replace(/out of (10|ten)\b/g, " ");

/** The first number 0–10 in an answer ("about six", "7", "maybe for"). */
export function parseNumber(text: string): number | null {
  for (const w of tokens(scoreText(text))) { const n = asNum(w, true); if (n !== null && n <= 10) return n; }
  return null;
}

export function parseSpeech(input: string): Heard {
  const out: Heard = { values: {}, ask: [], extras: [], signs: [], note: [] };
  const full = " " + scoreText(input) + " ";

  // Whole-sentence details (they can span two parts: "took meftal but it didn't help").
  const pads = full.match(/\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty) (pads?|pad changes|changes|tampons?|cups?|times? changed)\b/);
  if (pads) out.pads = /^\d/.test(pads[1]) ? Number(pads[1]) : WORDS[pads[1]];
  if (/\bno (big |large )?clots?\b/.test(full)) out.clots = false;
  else if (/\bclots?\b/.test(full)) out.clots = true;
  if (new RegExp(`\\b(didn'?t|did not|no) (take |have )?(any )?(${MED})\\b`).test(full)) out.relief = "none";
  else if (/\b(didn'?t|did not|does not|doesn'?t|not) (help|work)(ing|ed)?\b|\bno relief\b/.test(full) && MED_RE.test(full)) out.relief = "no";
  else if (/\bhelped (a bit|a little|slightly|somewhat|partly)\b|\b(a bit|a little|slightly) better\b/.test(full) && MED_RE.test(full)) out.relief = "some";
  else if (/\b(helped|worked|helps|relief)\b/.test(full) && MED_RE.test(full)) out.relief = "helped";
  if (/\bsoak(ing|ed|s)?\b/.test(full)) out.signs.push("soaking");
  if (/\bbleeding (between periods|after sex)\b|\bafter sex\b/.test(full)) out.signs.push("between");
  if (/\b(fainted|fainting|faint|passed out|dizzy|dizziness|very unwell)\b/.test(full)) out.signs.push("unwell");

  // Part by part.
  const parts = full.split(/[,.;!?]|\band\b|\bbut\b|\balso\b|\bbecause\b|\bplus\b|\bthen\b|\bwith\b/);
  for (const raw of parts) {
    const part = " " + raw.trim() + " ";
    const words = tokens(part);
    if (!words.length) continue;
    let matched = /\b(pads?|tampons?|cups?|changes|changed|clots?|soak\w*|dizz\w*|faint\w*|passed out|after sex|between periods|helped|help|helps|worked|relief)\b/.test(part) || MED_RE.test(part);

    for (const [x, re] of EXTRA_RULES) if (re.test(part)) { matched = true; if (!out.extras.includes(x)) out.extras.push(x); }

    // Pebbles named in this part (painkiller words removed first; "headache" is an extra sign, not the pain pebble).
    const clean = part.replace(MED_ALL, " ").replace(/\bhead ?aches?\b|\bmigraine\b/g, " ");
    const named = METRICS.filter((m) => NAME[m].test(clean));
    if (!named.length && !matched && MOOD_WORDS.test(clean)) named.push("mood");
    const t = tokens(clean);
    const isName = (m: Metric, w: string) => NAME[m].test(` ${w} `) || (m === "mood" && MOOD_WORDS.test(` ${w} `));

    for (const m of named) {
      matched = true;
      if (m === "pain" && /\bno (pain|cramps?)\b|\bpain ?free\b/.test(clean)) { out.values.pain = 0; continue; }
      if (m === "flow" && /\bno (bleeding|flow|period)\b/.test(clean)) { out.values.flow = 0; continue; }
      // A number right after the name ("pain seven", "mood is about 4"), or just before ("7 pain").
      const at = t.findIndex((w) => isName(m, w));
      let n: number | null = null;
      for (let j = at + 1; at >= 0 && j <= at + 4 && j < t.length; j++) {
        if (METRICS.some((o) => o !== m && isName(o, t[j]))) break;
        const v = asNum(t[j], j === at + 1);
        if (v !== null) { if (v <= 10 && !COUNTED.has(t[j + 1] ?? "")) n = v; break; }
      }
      if (n === null && at > 0) { const v = asNum(t[at - 1], false); if (v !== null && v <= 10 && !COUNTED.has(t[at] ?? "")) n = v; }
      if (n === null && named.length === 1) {
        // Only one pebble in this part: a lone score anywhere in it is that pebble's.
        const nums = t.map((w, i) => (COUNTED.has(t[i + 1] ?? "") ? null : asNum(w, false))).filter((v): v is number => v !== null && v <= 10);
        if (nums.length === 1) n = nums[0];
      }
      if (n !== null) out.values[m] = n;
      else if (!out.ask.includes(m)) out.ask.push(m);
    }

    const said = raw.trim().replace(/\s+/g, " ");
    if (matched) {
      if (named.includes("pain") && PLACE.test(clean)) out.note.push(said);
    } else if (words.some((w) => !FILLER.has(w) && !/^\d+$/.test(w)) && said.length > 2) {
      out.note.push(said);
    }
  }

  // A number said anywhere wins over an "ask" from another part.
  out.ask = out.ask.filter((m) => out.values[m] === undefined);
  out.note = [...new Set(out.note)];
  return out;
}

const RELIEF_TEXT: Record<Relief, string> = { none: "no pain relief", helped: "pain relief helped", some: "pain relief helped a little", no: "pain relief didn't help" };

/** "Pain 7 · clots · bloating": what was filled in, for her to check. */
export function heardSummary(h: Heard, labels: Record<Metric, string>) {
  const parts: string[] = [];
  for (const m of METRICS) if (h.values[m] !== undefined) parts.push(`${labels[m]} ${h.values[m]}`);
  if (h.pads !== undefined) parts.push(`${h.pads} changes`);
  if (h.clots !== undefined) parts.push(h.clots ? "clots" : "no clots");
  if (h.relief) parts.push(RELIEF_TEXT[h.relief]);
  if (h.extras.length) parts.push(h.extras.map((x) => x.replace("_", " ")).join(", "));
  if (h.signs.length) parts.push("a warning sign to check");
  return parts.join(" · ");
}
