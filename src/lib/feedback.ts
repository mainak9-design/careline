/** Quick feedback: stars, then "what got in the way?" chips. Ids must match the check in supabase/006. */
export const REASON_LABELS = {
  slow_logging: "Logging takes too long",
  hard_to_find: "Hard to find things",
  voice: "Voice didn't understand me",
  reminders: "Reminders don't work",
  invite: "Invite didn't reach her",
  summary: "Summary is hard to read",
  pdf: "PDF problems",
  too_many_steps: "Too many steps",
  slow_crash: "Slow or crashed",
  other: "Something else",
} as const;
export type Reason = keyof typeof REASON_LABELS;

export const REASONS_FOR: Record<"patient" | "doctor", Reason[]> = {
  patient: ["slow_logging", "hard_to_find", "voice", "reminders", "too_many_steps", "slow_crash", "other"],
  doctor: ["invite", "summary", "pdf", "too_many_steps", "slow_crash", "other"],
};

export const isReason = (r: string): r is Reason => r in REASON_LABELS;
