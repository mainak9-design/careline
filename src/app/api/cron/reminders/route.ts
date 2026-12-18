import { NextResponse, type NextRequest } from "next/server";
import { today } from "@/lib/dates";
import { sendPush } from "@/lib/push";
import { adminClient } from "@/lib/supabase/admin";

/**
 * Daily reminders, called by Vercel Cron (see vercel.json): 09:00 and 20:00 India time.
 * Skips anyone who already logged today. The message carries no health data.
 */
export async function GET(req: NextRequest) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const slot = req.nextUrl.searchParams.get("slot") === "morning" ? "morning" : "evening";
  const db = adminClient();
  if (!db) return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY not set" }, { status: 500 });
  const { data: subs } = await db.from("push_subscriptions").select("user_id, endpoint, p256dh, auth").eq("slot", slot);
  if (!subs?.length) return NextResponse.json({ slot, sent: 0 });
  const { data: logged } = await db.from("daily_logs").select("patient_id").eq("log_date", today()).in("patient_id", [...new Set(subs.map((s) => s.user_id))]);
  const done = new Set((logged ?? []).map((l) => l.patient_id));
  const due = subs.filter((s) => !done.has(s.user_id));
  const body = slot === "morning" ? "Good morning. Ten seconds for how you feel today?" : "A gentle nudge: how was today? Ten seconds is enough.";
  const res = await sendPush(due, { title: "Careline", body, url: "/patient" });
  if (res.gone.length) await db.from("push_subscriptions").delete().in("endpoint", res.gone);
  return NextResponse.json({ slot, due: due.length, sent: res.ok, removed: res.gone.length });
}
