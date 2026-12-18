export type Role = "patient" | "doctor";
export const METRICS = ["pain", "flow", "mood", "energy"] as const;
export type Metric = (typeof METRICS)[number];

export const SIGNS = ["soaking", "between", "unwell"] as const;
export type Sign = (typeof SIGNS)[number];

export const SIGN_LABELS: Record<Sign, string> = {
  soaking: "Soaking through a pad or tampon every hour",
  between: "Bleeding between periods or after sex",
  unwell: "I feel very unwell (sudden severe pain, fainting or dizziness)",
};

/** Optional extra signs (PCOS / PCOD, before a period). */
export const EXTRAS = ["acne", "hair_growth", "hair_thinning", "bloating", "headache", "poor_sleep"] as const;
export type Extra = (typeof EXTRAS)[number];
export const EXTRA_LABELS: Record<Extra, string> = {
  acne: "Acne", hair_growth: "Extra hair growth", hair_thinning: "Hair thinning", bloating: "Bloating", headache: "Headache", poor_sleep: "Poor sleep",
};

/** Did pain relief help? */
export const RELIEFS = ["none", "helped", "some", "no"] as const;
export type Relief = (typeof RELIEFS)[number];
export const RELIEF_LABELS: Record<Relief, string> = { none: "Didn't take any", helped: "Took some, it helped", some: "Helped a little", no: "Didn't help" };
export const RELIEF_SHORT: Record<Relief, string> = { none: "no pain relief", helped: "pain relief helped", some: "pain relief helped a little", no: "pain relief didn't help" };

export type Profile = {
  id: string;
  role: Role;
  full_name: string;
  clinic: string | null;
  registration_no: string | null;
  is_adult: boolean;
};

export type DailyLog = {
  id?: string;
  log_date: string; // YYYY-MM-DD
  pain: number | null;
  flow: number | null;
  mood: number | null;
  energy: number | null;
  signs: Sign[];
  note: string | null;
  /** Pad, tampon or cup changes that day (period days). */
  pads?: number | null;
  /** Clots bigger than a ₹2 coin (about 2.5 cm). */
  clots?: boolean | null;
  relief?: Relief | null;
  extras?: Extra[];
};

export type Period = { id?: string; start_date: string; end_date: string | null };

export type Plan = {
  id: string;
  doctor_id: string;
  patient_id: string | null;
  patient_label: string;
  track_items: Metric[];
  follow_up_date: string;
  invite_code: string;
  invite_expires_at: string;
  status: "invited" | "active" | "closed";
  created_at: string;
};

export type ShareStatus = "active" | "paused" | "stopped";
