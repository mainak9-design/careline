"use server";

import { getSession } from "@/lib/data";
import { isReason, REASONS_FOR } from "@/lib/feedback";

export type FeedbackInput = { rating: number; reasons: string[]; note: string; page: string };

/** Saves one quick-feedback entry for the signed-in user. Nobody can read feedback from the app. */
export async function sendFeedback(input: FeedbackInput): Promise<{ ok: boolean; error?: string }> {
  const s = await getSession();
  if (!s.supabase || !s.user || !s.profile) return { ok: false, error: "Sign in to send feedback." };
  const role = s.profile.role;
  const rating = Math.round(Number(input.rating));
  if (!(rating >= 1 && rating <= 5)) return { ok: false, error: "Tap a star first." };
  const allowed = new Set(REASONS_FOR[role]);
  const reasons = rating === 5 ? [] : [...new Set(input.reasons)].filter((r) => isReason(r) && allowed.has(r));
  const note = String(input.note ?? "").trim().slice(0, 500);
  // Only the path, never query strings (invite codes) or ids.
  const page = String(input.page ?? "").split("?")[0].replace(/\/[0-9a-f-]{20,}/gi, "/[id]").replace(/\/join\/[A-Za-z0-9]+/, "/join/[code]").slice(0, 120);

  const { error } = await s.supabase.from("feedback").insert({ user_id: s.user.id, role, rating, reasons, note: note || null, page: page || null });
  if (error) return { ok: false, error: error.code === "42501" ? "Thanks, we already have plenty from you today." : "That didn't send. Please try again." };
  return { ok: true };
}
