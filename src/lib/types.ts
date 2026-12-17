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
