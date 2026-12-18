import type { DailyLog, Metric } from "./types";

/**
 * Lab report values. Careline never adds its own medical ranges: a value is only called
 * "below" or "above" when the woman's own report printed a reference range for it.
 */
export type LabGroup = "blood" | "hormones" | "sugar" | "lipids" | "vitals";
export const GROUP_LABELS: Record<LabGroup, string> = {
  blood: "Blood and iron", hormones: "Hormones", sugar: "Sugar", lipids: "Cholesterol", vitals: "Vitals",
};

type Test = {
  label: string; group: LabGroup; unit: string;
  /** Names as labs print them. Matched case-insensitively at a word boundary. */
  names: string[];
  /** Pebbles worth reading next to this value. */
  metrics: Metric[];
  /** One plain, non-diagnostic line on why a doctor might look at it. */
  why: string;
};

export const TESTS = {
  hb: { label: "Haemoglobin", group: "blood", unit: "g/dL", names: ["haemoglobin", "hemoglobin", "hb", "hgb"], metrics: ["flow", "energy"], why: "Carries oxygen. Heavy periods can lower it." },
  rbc: { label: "Red blood cells", group: "blood", unit: "million/µL", names: ["rbc count", "red blood cell count", "total rbc", "rbc"], metrics: ["flow", "energy"], why: "Part of a full blood count." },
  pcv: { label: "Haematocrit (PCV)", group: "blood", unit: "%", names: ["pcv", "hematocrit", "haematocrit", "hct"], metrics: ["flow", "energy"], why: "Share of blood made of red cells." },
  mcv: { label: "MCV", group: "blood", unit: "fL", names: ["mcv", "mean corpuscular volume"], metrics: ["flow"], why: "Red cell size. Often small with low iron." },
  wbc: { label: "White blood cells", group: "blood", unit: "/µL", names: ["total wbc count", "wbc count", "total leucocyte count", "total leukocyte count", "tlc", "wbc"], metrics: [], why: "Part of a full blood count." },
  platelets: { label: "Platelets", group: "blood", unit: "/µL", names: ["platelet count", "platelets", "plt"], metrics: ["flow"], why: "Help blood clot." },
  ferritin: { label: "Ferritin", group: "blood", unit: "ng/mL", names: ["serum ferritin", "ferritin"], metrics: ["flow", "energy"], why: "Iron stores. Often checked with heavy periods." },
  iron: { label: "Serum iron", group: "blood", unit: "µg/dL", names: ["serum iron", "iron, serum", "iron serum"], metrics: ["flow", "energy"], why: "Iron in the blood today." },
  b12: { label: "Vitamin B12", group: "blood", unit: "pg/mL", names: ["vitamin b12", "vit b12", "vitamin b 12", "cyanocobalamin", "b12"], metrics: ["energy", "mood"], why: "Low levels can add to tiredness." },
  vitd: { label: "Vitamin D (25-OH)", group: "blood", unit: "ng/mL", names: ["25-oh vitamin d", "25 oh vitamin d", "25-hydroxy vitamin d", "vitamin d3", "vitamin d", "vit d"], metrics: ["energy", "mood", "pain"], why: "Low levels are common and can add to aches and tiredness." },
  tsh: { label: "TSH", group: "hormones", unit: "µIU/mL", names: ["tsh", "thyroid stimulating hormone"], metrics: ["energy", "mood", "flow"], why: "Thyroid check. Thyroid changes can affect cycles." },
  ft4: { label: "Free T4", group: "hormones", unit: "ng/dL", names: ["free t4", "ft4", "free thyroxine"], metrics: ["energy", "mood"], why: "Thyroid hormone." },
  ft3: { label: "Free T3", group: "hormones", unit: "pg/mL", names: ["free t3", "ft3", "free triiodothyronine"], metrics: ["energy", "mood"], why: "Thyroid hormone." },
  fsh: { label: "FSH", group: "hormones", unit: "mIU/mL", names: ["fsh", "follicle stimulating hormone"], metrics: ["flow"], why: "Controls the ovaries. Read with the day of her cycle." },
  lh: { label: "LH", group: "hormones", unit: "mIU/mL", names: ["lh", "luteinizing hormone", "luteinising hormone"], metrics: ["flow"], why: "Read with FSH and the day of her cycle." },
  amh: { label: "AMH", group: "hormones", unit: "ng/mL", names: ["amh", "anti mullerian hormone", "anti-mullerian hormone", "anti müllerian hormone"], metrics: [], why: "Linked to egg reserve; often high with PCOS." },
  prolactin: { label: "Prolactin", group: "hormones", unit: "ng/mL", names: ["prolactin", "prl"], metrics: ["flow"], why: "High levels can upset cycles." },
  testosterone: { label: "Testosterone", group: "hormones", unit: "ng/dL", names: ["total testosterone", "testosterone"], metrics: [], why: "Often checked for PCOS, acne or extra hair growth." },
  estradiol: { label: "Oestradiol (E2)", group: "hormones", unit: "pg/mL", names: ["estradiol", "oestradiol", "e2"], metrics: ["flow", "mood"], why: "Main oestrogen. Changes through the cycle." },
  progesterone: { label: "Progesterone", group: "hormones", unit: "ng/mL", names: ["progesterone"], metrics: ["flow", "mood"], why: "Rises after ovulation. Read with the cycle day." },
  dheas: { label: "DHEA-S", group: "hormones", unit: "µg/dL", names: ["dhea-s", "dheas", "dhea sulphate", "dhea sulfate"], metrics: [], why: "Adrenal hormone, sometimes checked for PCOS." },
  shbg: { label: "SHBG", group: "hormones", unit: "nmol/L", names: ["shbg", "sex hormone binding globulin"], metrics: [], why: "Carries hormones in the blood; read with testosterone." },
  glucose_f: { label: "Fasting glucose", group: "sugar", unit: "mg/dL", names: ["fasting blood sugar", "fasting plasma glucose", "glucose fasting", "fasting glucose", "fbs"], metrics: ["energy"], why: "Blood sugar after not eating. Often checked with PCOS." },
  glucose_pp: { label: "Glucose after a meal", group: "sugar", unit: "mg/dL", names: ["post prandial blood sugar", "postprandial glucose", "glucose pp", "ppbs"], metrics: ["energy"], why: "Blood sugar two hours after eating." },
  hba1c: { label: "HbA1c", group: "sugar", unit: "%", names: ["hba1c", "glycated haemoglobin", "glycated hemoglobin", "glycosylated haemoglobin", "glycosylated hemoglobin"], metrics: ["energy"], why: "Average blood sugar over about three months." },
  insulin_f: { label: "Fasting insulin", group: "sugar", unit: "µIU/mL", names: ["fasting insulin", "insulin fasting", "insulin"], metrics: [], why: "Sometimes checked with PCOS." },
  chol: { label: "Total cholesterol", group: "lipids", unit: "mg/dL", names: ["total cholesterol", "cholesterol total", "serum cholesterol"], metrics: [], why: "Part of a heart-health check." },
  tg: { label: "Triglycerides", group: "lipids", unit: "mg/dL", names: ["triglycerides", "triglyceride"], metrics: [], why: "Blood fats. Part of a lipid profile." },
  hdl: { label: "HDL cholesterol", group: "lipids", unit: "mg/dL", names: ["hdl cholesterol", "hdl"], metrics: [], why: "The 'good' cholesterol." },
  ldl: { label: "LDL cholesterol", group: "lipids", unit: "mg/dL", names: ["ldl cholesterol", "ldl"], metrics: [], why: "Part of a lipid profile." },
  bp_sys: { label: "Blood pressure (top)", group: "vitals", unit: "mmHg", names: [], metrics: [], why: "Systolic pressure." },
  bp_dia: { label: "Blood pressure (bottom)", group: "vitals", unit: "mmHg", names: [], metrics: [], why: "Diastolic pressure." },
  pulse: { label: "Pulse", group: "vitals", unit: "beats/min", names: ["pulse rate", "heart rate", "pulse"], metrics: ["energy"], why: "Heart beats a minute at rest." },
  weight: { label: "Weight", group: "vitals", unit: "kg", names: ["body weight", "weight"], metrics: [], why: "Changes can affect cycles." },
  bmi: { label: "BMI", group: "vitals", unit: "kg/m²", names: ["bmi", "body mass index"], metrics: [], why: "Weight for height." },
} satisfies Record<string, Test>;

/** Bounds for catching misread numbers (a lost decimal point), NOT medical ranges. Wide on purpose. */
const POSSIBLE: Record<keyof typeof TESTS, [number, number]> = {
  hb: [3, 25], rbc: [1, 10], pcv: [10, 70], mcv: [40, 140], wbc: [0.5, 100000], platelets: [0.1, 2000000], ferritin: [0.5, 5000],
  iron: [5, 500], b12: [50, 5000], vitd: [2, 200], tsh: [0.005, 100], ft4: [0.1, 10], ft3: [0.5, 20], fsh: [0.1, 200], lh: [0.1, 200],
  amh: [0.01, 30], prolactin: [0.5, 500], testosterone: [0.05, 2000], estradiol: [1, 5000], progesterone: [0.05, 100], dheas: [5, 1500],
  shbg: [5, 300], glucose_f: [30, 600], glucose_pp: [30, 700], hba1c: [3, 20], insulin_f: [0.5, 300], chol: [50, 600], tg: [20, 2000],
  hdl: [10, 150], ldl: [10, 400], bp_sys: [60, 250], bp_dia: [30, 160], pulse: [30, 220], weight: [20, 250], bmi: [10, 70],
};

/** True when a number looks misread: impossible for the test, a range back to front, or far from its own printed range. */
export function looksMisread(test: string, value: number, lo: number | null, hi: number | null) {
  if (!Number.isFinite(value)) return true;
  if (lo !== null && hi !== null && lo > hi) return true;
  if (lo !== null && hi !== null && (value > hi * 4 || value < lo / 4)) return true;
  // OCR often drops the point in a range ("1.5 - 4.1" read as "15-41"): flag it when a point would put the value inside.
  if (lo !== null && hi !== null && (value < lo || value > hi)) {
    if (value >= lo / 10 && value <= hi / 10) return true;
    if (value >= lo * 10 && value <= hi * 10) return true;
  }
  if (!(test in POSSIBLE)) return false;
  const [a, b] = POSSIBLE[test as keyof typeof TESTS];
  return [value, lo, hi].some((v) => v !== null && (v < a || v > b));
}

export type TestKey = keyof typeof TESTS;
export const TEST_KEYS = Object.keys(TESTS) as TestKey[];
export const isTestKey = (k: string): k is TestKey => k in TESTS;

/** One value she confirmed. `test` is a key from TESTS, or "other" with her own name. */
export type LabResult = {
  id?: string;
  report_date: string; // YYYY-MM-DD
  test: string;
  name: string;
  value: number;
  unit: string;
  ref_low: number | null;
  ref_high: number | null;
};

/** A value found in a report, before she checks it. */
export type Found = { test: TestKey | "other"; name: string; value: string; unit: string; ref_low: string; ref_high: string };

export function labelOf(r: { test: string; name: string }) {
  return isTestKey(r.test) ? TESTS[r.test].label : r.name;
}

/** Below / within / above the range printed on her own report; null when no range was printed. */
export function vsRange(r: Pick<LabResult, "value" | "ref_low" | "ref_high">): "low" | "high" | "in" | null {
  if (r.ref_low === null && r.ref_high === null) return null;
  if (r.ref_low !== null && r.value < r.ref_low) return "low";
  if (r.ref_high !== null && r.value > r.ref_high) return "high";
  return "in";
}

export const RANGE_WORDS = { low: "below the lab's range", high: "above the lab's range", in: "within the lab's range" } as const;

export function rangeLabel(r: Pick<LabResult, "ref_low" | "ref_high">) {
  if (r.ref_low !== null && r.ref_high !== null) return `${fmt(r.ref_low)}–${fmt(r.ref_high)}`;
  if (r.ref_low !== null) return `over ${fmt(r.ref_low)}`;
  if (r.ref_high !== null) return `under ${fmt(r.ref_high)}`;
  return "";
}

export const fmt = (n: number) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100));

// ── Reading report text ────────────────────────────────────────────

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s.:-]*");
const NUM = String.raw`(\d{1,6}(?:[.,]\d{1,3})?)`;
const MATCHERS = TEST_KEYS.flatMap((k) =>
  [...TESTS[k].names].sort((a, b) => b.length - a.length).map((n) => ({ key: k, re: new RegExp(`(?:^|[^a-z0-9])${esc(n)}(?![a-z0-9])`, "i") })),
).sort((a, b) => b.re.source.length - a.re.source.length);

const toNum = (s: string) => s.replace(",", ".");
const UNIT = /(?:^|[\s(])((?:g|mg|ng|pg|µg|ug|mcg)\/dl|(?:ng|pg|µg|ug)\/ml|(?:µiu|uiu|miu)\/ml|miu\/l|(?:n|p|m)mol\/l|million\/cumm|mill\/cumm|lakhs?\/cumm|\/cumm|\/µl|fl|%|kg\/m2|kg\/m²|kg|mmhg|bpm)(?![a-z])/i;

/** Reads lab-report text (from OCR or a PDF) line by line. She checks everything before it is saved. */
export function parseReport(text: string): { found: Found[]; date: string | null } {
  const found: Found[] = [];
  const seen = new Set<string>();
  const lines = text.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);

  for (const line of lines) {
    // Every test name on the line, left to right; each value is read from the text up to the next name.
    const hits: { key: TestKey | "bp"; at: number; end: number }[] = [];
    const bp = line.match(/\b(?:bp|blood pressure)\b/i);
    if (bp) hits.push({ key: "bp", at: bp.index!, end: bp.index! + bp[0].length });
    for (const m of MATCHERS) {
      const g = new RegExp(m.re.source, "gi");
      for (const x of line.matchAll(g)) {
        const at = x.index! + (x[0].length - x[0].trimStart().replace(/^[^a-z0-9]/i, "").length);
        const e = x.index! + x[0].length;
        if (!hits.some((h) => at < h.end && e > h.at)) hits.push({ key: m.key, at, end: e });
      }
    }
    hits.sort((a, b) => a.at - b.at);
    hits.forEach((h, i) => {
      const seg = line.slice(h.end, hits[i + 1]?.at ?? line.length);
      if (h.key === "bp") {
        const v = seg.match(/(\d{2,3})\s*\/\s*(\d{2,3})/);
        if (!v || seen.has("bp_sys")) return;
        seen.add("bp_sys");
        found.push({ test: "bp_sys", name: "", value: v[1], unit: "mmHg", ref_low: "", ref_high: "" });
        found.push({ test: "bp_dia", name: "", value: v[2], unit: "mmHg", ref_low: "", ref_high: "" });
        return;
      }
      if (seen.has(h.key)) return;
      // Skip method words in brackets, e.g. "(CLIA)", then take the first number.
      const rest = seg.replace(/\([^)]*\)/g, " ");
      const v = rest.match(new RegExp(`[<>]?\\s*${NUM}`));
      if (!v) return;
      const tail = rest.slice((v.index ?? 0) + v[0].length);
      const range = tail.match(new RegExp(`${NUM}\\s*(?:-|–|to)\\s*${NUM}`, "i"));
      const lt = tail.match(new RegExp(`(?:<|less than|upto|up to)\\s*${NUM}`, "i"));
      const gt = tail.match(new RegExp(`(?:>|more than|above)\\s*${NUM}`, "i"));
      const unit = tail.match(UNIT);
      seen.add(h.key);
      found.push({
        test: h.key, name: "", value: toNum(v[1]),
        unit: unit ? unit[1] : TESTS[h.key].unit,
        ref_low: range ? toNum(range[1]) : gt ? toNum(gt[1]) : "",
        ref_high: range ? toNum(range[2]) : lt ? toNum(lt[1]) : "",
      });
    });
  }
  return { found, date: findDate(text) };
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** The report's date, if one is printed (dd/mm/yyyy, dd-Mon-yyyy or yyyy-mm-dd). */
export function findDate(text: string): string | null {
  const pad = (n: number) => String(n).padStart(2, "0");
  const ok = (y: number, mo: number, d: number) => y > 2000 && y < 2100 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31 ? `${y}-${pad(mo)}-${pad(d)}` : null;
  let m = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (m) { const r = ok(+m[1], +m[2], +m[3]); if (r) return r; }
  m = text.match(/\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\b/);
  if (m) { const r = ok(+m[3], +m[2], +m[1]); if (r) return r; }
  m = text.match(/\b(\d{1,2})[\s-]([A-Za-z]{3})[a-z]*[\s,-]+(\d{4})\b/);
  if (m) { const mo = MONTHS.indexOf(m[2].toLowerCase()) + 1; const r = ok(+m[3], mo, +m[1]); if (r) return r; }
  return null;
}

// ── Next to her pebbles ────────────────────────────────────────────

/** Average of the related pebbles in the 30 days up to the report date. */
export function pebblesBefore(logs: DailyLog[], date: string, metrics: Metric[]) {
  const from = new Date(date + "T00:00:00Z").getTime() - 30 * 864e5;
  const to = new Date(date + "T00:00:00Z").getTime();
  const window = logs.filter((l) => { const t = new Date(l.log_date + "T00:00:00Z").getTime(); return t >= from && t <= to; });
  return metrics.flatMap((m) => {
    // Flow only means something on bleeding days.
    const vals = window.map((l) => l[m]).filter((v): v is number => v !== null && v !== undefined && (m !== "flow" || v > 0));
    return vals.length >= 3 ? [{ metric: m, avg: Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10, days: vals.length, periodDays: m === "flow" }] : [];
  });
}

/** Newest value per test, newest report first. */
export function latestByTest(results: LabResult[]) {
  const sorted = [...results].sort((a, b) => b.report_date.localeCompare(a.report_date));
  const out = new Map<string, LabResult & { previous?: LabResult }>();
  for (const r of sorted) {
    const k = r.test === "other" ? `other:${r.name.toLowerCase()}` : r.test;
    const cur = out.get(k);
    if (!cur) out.set(k, { ...r });
    else if (!cur.previous) cur.previous = r;
  }
  return [...out.values()];
}
