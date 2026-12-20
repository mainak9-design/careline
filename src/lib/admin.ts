import "server-only";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/data";
import { adminClient } from "@/lib/supabase/admin";

/** Admins are the emails in ADMIN_EMAILS (comma-separated, server-only, set in Vercel). */
export function isAdminEmail(email: string | undefined | null) {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return list.includes(email.toLowerCase());
}

/**
 * For every admin page and action. Anyone else gets a plain 404, so the console's existence isn't advertised.
 * Returns a service-role client: it bypasses RLS, so admin code must never select health values
 * (pain/flow/mood/energy, signs, notes, period dates, lab values), only ids, dates and counts.
 */
export async function requireAdmin() {
  const s = await getSession();
  if (!s.supabase) redirect("/setup");
  if (!s.user) redirect("/login?next=/admin");
  if (!isAdminEmail(s.user.email)) notFound();
  const db = adminClient();
  if (!db) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set: the admin console needs it.");
  return { user: s.user, db };
}

export type AdminDb = Awaited<ReturnType<typeof requireAdmin>>["db"];

/** A timestamp as an IST calendar day (YYYY-MM-DD). */
export const istDay = (ts: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(ts));
