import type { Extra, Metric, Relief, Sign } from "./types";
import { asciiDigits, HINGLISH, NATIVE_STEMS, NATIVE_WORDS, type Lang } from "./voice-lexicon";

/**
 * Turns a spoken (or typed) sentence into a draft log, in English or an Indian language.
 * Fixed rules, no AI, nothing guessed:
 * - a number she says sets that pebble ("pain seven", "दर्द सात" → 7);
 * - a feeling with no number ("tired", "heavy flow", "feeling low") is asked as a follow-up;
 * - each word is matched to a reason (pebbles, period details, pain relief, extra signs,
 *   warning signs); words that match nothing go to her note, in the words she used.
 * Works word by word, so it needs no commas (speech rarely has them).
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

const NUM: Record<string, number> = {
  zero: 0, nil: 0, one: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20,
};
const HOMOPHONES = new Set(["to", "too", "for"]);
const asNum = (t: string, loose: boolean) =>
  /^\d{1,2}$/.test(t) ? Number(t) : t in NUM && (loose || !HOMOPHONES.has(t)) ? NUM[t] : null;

const set = (s: string) => new Set(s.split(" "));
const NAME: Record<Metric, Set<string>> = {
  pain: set("pain pains painful cramps cramp cramping ache aches aching hurts hurt hurting sore"),
  flow: set("flow bleeding bleed period periods spotting heavy"),
  energy: set("energy energetic tired tiredness exhausted exhaustion drained weak weakness fatigue fatigued sleepy lethargic worn wiped"),
  mood: set("mood moody"),
};
/** Names that take an adjective before or after ("bad cramps", "energy low"). */
const NOUNS = set("pain pains cramps cramp flow bleeding period periods energy mood");
const MOOD_WORDS = set("sad low down anxious anxiety irritable irritated stressed upset teary tearful crying depressed angry cranky emotional happy cheerful calm okay ok fine good great bad awful terrible lonely overwhelmed better worse nervous worried frustrated");
const DESC = set("very really so quite bit little a slightly slight mild severe strong terrible unbearable worst extreme sharp dull light heavy low high good great okay ok fine bad much lot less more normal medium moderate too super horrible awful");
const LINK = set("is was are were feels feel feeling about around at like maybe level of a an my the its it's quite probably say i'd would be");
const CONNECT = set("| and but also because plus then with so");
/** A number followed by one of these counts something else ("two clots"); it is not a score. */
const COUNTED = set("clot clots pad pads changes change tampon tampons cups times days day hours hour tablets tablet pills pill");
const FILLER = set("today i i'm im am have has had feel feeling felt feels it it's its is was a an the my me bit little um uh so very really quite also just now still kind of like some been this morning evening night yesterday yes no not ok hello hi that's all thanks thank you much more than usual lot lots pretty again since got getting took take taking | and but because plus then with");
const TRIM = set("and but so um uh also just then with because i am is was it the a an my");

const MED = "pain ?killers?|painkiller|pain relief|tablets?|pills?|medicines?|medicine|meds|meftal|ibuprofen|paracetamol|crocin|combiflam|dolo|brufen";

const EXTRA_RULES: [Extra, RegExp][] = [
  ["acne", /\b(acne|pimples?|breakouts?)\b/g],
  ["hair_growth", /\b(extra|facial|chin|more) hair\b|\bhair growth\b/g],
  ["hair_thinning", /\bhair (fall|falling|loss|thinning)\b|\b(losing|thinning) hair\b/g],
  ["bloating", /\b(bloat(ed|ing)?|gas|gassy)\b/g],
  ["headache", /\b(headache|head ache|migraine)\b/g],
  ["poor_sleep", /\b(poor sleep|slept badly|slept poorly|couldn'?t sleep|could not sleep|can'?t sleep|insomnia|bad sleep|didn'?t sleep|no sleep|sleep (no|not)|sleepless)\b/g],
];

type Seg = { orig: string; en: string[] };

/** Splits her words and maps each to English (Indian-language words through the lexicon). */
function segment(input: string, lang: Lang): Seg[] {
  const text = asciiDigits(input.normalize("NFC").toLowerCase().replace(/[’]/g, "'"))
    .replace(/(\d+)\s*\/\s*10\b/g, "$1").replace(/\bout of (10|ten)\b/g, " ")
    .replace(/[,.;!?।॥:]/g, " | ");
  const raw = text.split(/\s+/).map((t) => (t === "|" ? t : t.replace(/[^\p{L}\p{M}\p{N}']/gu, ""))).filter(Boolean);
  const dict = lang === "hi" ? { ...HINGLISH, ...NATIVE_WORDS } : NATIVE_WORDS;
  const words = (s: string) => s.split(" ").filter(Boolean);
  const segs: Seg[] = [];
  for (let i = 0; i < raw.length; ) {
    const t = raw[i];
    if (t === "|") { segs.push({ orig: "", en: ["|"] }); i++; continue; }
    let hit = false;
    for (const n of [3, 2, 1]) {
      if (i + n > raw.length) continue;
      const key = raw.slice(i, i + n).join(" ");
      if (key in dict) { segs.push({ orig: key, en: words(dict[key]) }); i += n; hit = true; break; }
    }
    if (hit) continue;
    if (/^[a-z0-9']+$/.test(t)) { segs.push({ orig: t, en: [t] }); i++; continue; }
    // Indian-script word not in the list: look for known parts inside it ("வலியும்" → pain).
    const en: string[] = [];
    for (let p = 0; p < t.length; ) {
      const stem = NATIVE_STEMS.find(([k]) => t.startsWith(k, p));
      if (stem) { en.push(...words(stem[1])); p += stem[0].length; } else p++;
    }
    segs.push({ orig: t, en: en.length ? en : [t] });
    i++;
  }
  return segs;
}

export function parseSpeech(input: string, lang: Lang = "en"): Heard {
  const out: Heard = { values: {}, ask: [], extras: [], signs: [], note: [] };
  const segs = segment(input, lang);
  const toks: string[] = [];
  const segOf: number[] = [];
  segs.forEach((sg, si) => sg.en.forEach((w) => { toks.push(w); segOf.push(si); }));
  const claimed = toks.map(() => false);

  // Character offsets, so sentence-level patterns can claim the words they used.
  const starts: number[] = [];
  let s = "";
  toks.forEach((t, i) => { starts[i] = s.length + (i ? 1 : 0); s += (i ? " " : "") + t; });
  const claimRange = (a: number, b: number) => toks.forEach((t, i) => { if (starts[i] < b && starts[i] + t.length > a) claimed[i] = true; });
  const isFree = (a: number, b: number) => toks.every((t, i) => !(starts[i] < b && starts[i] + t.length > a) || !claimed[i]);
  /** Finds a pattern and claims its words; `free` skips matches on words another rule already used. */
  const scan = (re: RegExp, fn?: (m: RegExpMatchArray) => void, free = false) => {
    let any = false;
    for (const m of s.matchAll(re)) {
      if (free && !isFree(m.index!, m.index! + m[0].length)) continue;
      any = true; fn?.(m); claimRange(m.index!, m.index! + m[0].length);
    }
    return any;
  };
  const tokenAt = (offset: number) => starts.findIndex((st, i) => st <= offset && offset < st + toks[i].length);
  const origOf = (a: number, b: number) => {
    const from = segOf[a], to = segOf[b];
    return segs.slice(from, to + 1).map((g) => g.orig).filter(Boolean).join(" ").trim();
  };

  // Warning signs: ticked for her to confirm, never saved without her tap.
  if (scan(/\bsoak(ing|ed|s)?\b/g)) out.signs.push("soaking");
  if (scan(/\bbleeding (between periods|after sex)\b|\bafter sex\b/g)) out.signs.push("between");
  if (scan(/\b(fainted|fainting|faint|passed out|dizzy|dizziness|very unwell)\b/g)) out.signs.push("unwell");

  // Period details.
  scan(/\b(changed )?(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty) (pads?|pad changes|changes|tampons?|cups?|times)( changed)?\b/g, (m) => {
    out.pads = /^\d/.test(m[2]) ? Number(m[2]) : NUM[m[2]];
  });
  if (scan(/\bno (big |large )?clots?\b|\bclots? (no|not|none)\b/g)) out.clots = false;
  else if (scan(/\b((\d{1,2}|one|two|three|four|five|big|large|some|many|few) )?clots?\b/g)) out.clots = true;

  // Pain relief.
  const med = new RegExp(`\\b(${MED})\\b`);
  const tookMed = med.test(s);
  if (new RegExp(`\\b(didn'?t|did not|no) (take |have )?(any )?(${MED})\\b`).test(s)) out.relief = "none";
  else if (/\b(didn'?t|did not|does not|doesn'?t|not) (help|work)\w*\b|\bno relief\b|\brelief (no|not)\b/.test(s) && tookMed) out.relief = "no";
  else if (/\bhelped (a bit|a little|slightly|somewhat|partly)\b|\b(a bit|a little|slightly) (better|helped)\b/.test(s) && tookMed) out.relief = "some";
  else if (/\b(helped|worked|helps|relief)\b/.test(s) && tookMed) out.relief = "helped";
  scan(new RegExp(`\\b((took|take|had|taking) )?(a |an |some )?(${MED})\\b`, "g"));
  scan(/\b(didn'?t|did not|does not|doesn'?t|not|no) (help|work)\w*\b|\b(no )?relief( no| not)?\b|\b(it )?(helped|helps|worked)( a bit| a little| slightly| somewhat| partly)?\b|\b(a bit|a little|slightly) (better|helped)\b/g);

  for (const [x, re] of EXTRA_RULES) if (scan(re)) out.extras.push(x);

  // Where it hurts ("back pain", "pain in my back"): a pebble can't hold it, so it goes to her note too.
  const painWords: number[] = [];
  scan(/\b(lower )?(back|legs?|thighs?|stomach|belly|tummy|pelvis|pelvic|breasts?|chest|side|hips?|joints?) (pain|ache|cramps?)\b|\b(pain|ache)s? in (my |the )?(lower )?(back|legs?|thighs?|stomach|belly|tummy|pelvis|breasts?|chest|side|hips?)\b/g, (m) => {
    const a = tokenAt(m.index!), b = tokenAt(m.index! + m[0].length - 1);
    out.note.push(origOf(a, b));
    for (let k = a; k <= b; k++) if (NAME.pain.has(toks[k])) painWords.push(k);
  });
  // ...but the pain word itself still sets or asks the pain pebble.
  for (const k of painWords) claimed[k] = false;

  // "No pain" / "pain nahi" / "no bleeding" are a clear 0.
  scan(/\bno (pain|pains|cramps?)\b|\bpain ?free\b|\b(pain|cramps?) (is |are )?(no|not|none|nil|zero|gone)\b(?! help| work| going| reduc| less| better| sleep| relief)/g, () => { out.values.pain = 0; }, true);
  scan(/\bno (bleeding|flow|period|spotting)\b|\b(bleeding|flow) (is |has )?(no|not|none|nil|stopped)\b(?! sleep| relief)/g, () => { out.values.flow = 0; }, true);

  // Pebbles, word by word.
  const otherName = (m: Metric, w: string) => METRICS.some((o) => o !== m && NAME[o].has(w));
  function settle(m: Metric, i: number) {
    claimed[i] = true;
    if (NOUNS.has(toks[i])) for (let k = i - 1; k >= 0 && !claimed[k] && DESC.has(toks[k]); k--) claimed[k] = true;
    let n: number | null = null;
    if (i > 0 && !claimed[i - 1]) { const v = asNum(toks[i - 1], false); if (v !== null && v <= 10) { n = v; claimed[i - 1] = true; } }
    let j = i + 1;
    for (; n === null && j < toks.length && j <= i + 5; j++) {
      const t = toks[j];
      if (CONNECT.has(t) || otherName(m, t) || (claimed[j] && !LINK.has(t))) break;
      const v = asNum(t, j === i + 1);
      if (v !== null) {
        if (!COUNTED.has(toks[j + 1] ?? "") && v <= 10) { n = v; for (let k = i; k <= j; k++) claimed[k] = true; }
        break;
      }
      if (!(LINK.has(t) || DESC.has(t) || NAME[m].has(t))) break;
    }
    if (n === null && NOUNS.has(toks[i])) for (let k = i + 1; k < toks.length && (LINK.has(toks[k]) || DESC.has(toks[k])) && !claimed[k]; k++) claimed[k] = true;
    if (n !== null) out.values[m] = n;
    else if (out.values[m] === undefined && !out.ask.includes(m)) out.ask.push(m);
  }
  toks.forEach((t, i) => { if (claimed[i]) return; const m = METRICS.find((x) => NAME[x].has(t)); if (m) settle(m, i); });
  toks.forEach((t, i) => { if (!claimed[i] && MOOD_WORDS.has(t)) settle("mood", i); });

  // Whatever is left, in her words.
  for (let i = 0; i < toks.length; ) {
    if (claimed[i] || CONNECT.has(toks[i])) { i++; continue; }
    let j = i;
    while (j + 1 < toks.length && !claimed[j + 1] && !CONNECT.has(toks[j + 1])) j++;
    let a = i, b = j;
    while (a <= b && TRIM.has(toks[a])) a++;
    while (b >= a && TRIM.has(toks[b])) b--;
    const run = toks.slice(a, b + 1);
    if (run.some((w) => !FILLER.has(w) && asNum(w, false) === null)) { const said = origOf(a, b); if (said.length > 1) out.note.push(said); }
    i = j + 1;
  }

  out.ask = out.ask.filter((m) => out.values[m] === undefined);
  out.note = [...new Set(out.note)];
  return out;
}

/** The first number 0–10 in an answer ("about six", "7", "सात", "ஏழு"). */
export function parseNumber(text: string, lang: Lang = "en"): number | null {
  for (const sg of segment(text, lang)) for (const w of sg.en) { const n = asNum(w, true); if (n !== null && n <= 10) return n; }
  return null;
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
