import "server-only";
import { istDay, type AdminDb } from "@/lib/admin";

/**
 * Admin data. Only ids, roles, dates and counts. Never health values (pain/flow/mood/energy, signs,
 * notes, period dates, lab values) and never who wrote a community post (community is anonymous).
 */

type Row = Record<string, unknown>;
/** A table that isn't there yet (migration not run) counts as empty instead of breaking the page. */
async function rows<T = Row>(q: PromiseLike<{ data: unknown; error: unknown }>): Promise<T[]> {
  const { data, error } = await q;
  return error || !Array.isArray(data) ? [] : (data as T[]);
}

export type AdminUser = {
  id: string; email: string | null; provider: string; created_at: string; last_sign_in_at: string | null;
  role: "patient" | "doctor" | null; name: string | null; clinic: string | null;
  logs: number; lastLog: string | null; plans: number; sharing: "on" | "paused" | "off" | null; feedback: number;
};

export async function loadUsers(db: AdminDb): Promise<AdminUser[]> {
  const all: { id: string; email?: string; created_at: string; last_sign_in_at?: string | null; app_metadata: Row }[] = [];
  for (let page = 1; page <= 20; page++) {
    const { data } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    const list = data?.users ?? [];
    all.push(...list);
    if (list.length < 1000) break;
  }
  const [profiles, logs, plans, shares, feedback] = await Promise.all([
    rows<{ id: string; role: "patient" | "doctor"; full_name: string; clinic: string | null }>(db.from("profiles").select("id, role, full_name, clinic")),
    rows<{ patient_id: string; created_at: string }>(db.from("daily_logs").select("patient_id, created_at").limit(100000)),
    rows<{ doctor_id: string; patient_id: string | null }>(db.from("care_plans").select("doctor_id, patient_id")),
    rows<{ patient_id: string; status: string }>(db.from("shares").select("patient_id, status")),
    rows<{ user_id: string }>(db.from("feedback").select("user_id")),
  ]);
  const prof = new Map(profiles.map((p) => [p.id, p]));
  const logCount = new Map<string, { n: number; last: string }>();
  for (const l of logs) {
    const c = logCount.get(l.patient_id) ?? { n: 0, last: "" };
    c.n++; if (l.created_at > c.last) c.last = l.created_at;
    logCount.set(l.patient_id, c);
  }
  const count = <T,>(list: T[], key: (x: T) => string | null) => {
    const m = new Map<string, number>();
    for (const x of list) { const k = key(x); if (k) m.set(k, (m.get(k) ?? 0) + 1); }
    return m;
  };
  const plansBy = count(plans, (p) => p.doctor_id), joinedBy = count(plans, (p) => p.patient_id), fbBy = count(feedback, (f) => f.user_id);
  const shareBy = new Map<string, string[]>();
  for (const s of shares) shareBy.set(s.patient_id, [...(shareBy.get(s.patient_id) ?? []), s.status]);

  return all.map((u) => {
    const p = prof.get(u.id);
    const st = shareBy.get(u.id);
    return {
      id: u.id, email: u.email ?? null, provider: String(u.app_metadata?.provider ?? "—"),
      created_at: u.created_at, last_sign_in_at: u.last_sign_in_at ?? null,
      role: p?.role ?? null, name: p?.full_name ?? null, clinic: p?.clinic ?? null,
      logs: logCount.get(u.id)?.n ?? 0, lastLog: logCount.get(u.id)?.last || null,
      plans: p?.role === "doctor" ? plansBy.get(u.id) ?? 0 : joinedBy.get(u.id) ?? 0,
      sharing: p?.role !== "patient" ? null : !st ? "off" : st.includes("active") ? "on" : st.includes("paused") ? "paused" : "off",
      feedback: fbBy.get(u.id) ?? 0,
    } satisfies AdminUser;
  }).sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export type FeedbackRow = { id: string; user_id: string; role: "patient" | "doctor"; rating: number; reasons: string[]; note: string | null; page: string | null; created_at: string };

export async function loadFeedback(db: AdminDb): Promise<FeedbackRow[]> {
  return rows<FeedbackRow>(db.from("feedback").select("*").order("created_at", { ascending: false }).limit(2000));
}

/** Counts for the overview: totals and a day-by-day table for the last 14 days (IST). */
export async function loadUsage(db: AdminDb, users: AdminUser[], feedback: FeedbackRow[]) {
  const [logs, plans, reviews, posts, enquiries, reports, pushes] = await Promise.all([
    rows<{ patient_id: string; created_at: string }>(db.from("daily_logs").select("patient_id, created_at").limit(100000)),
    rows<{ created_at: string; status: string }>(db.from("care_plans").select("created_at, status")),
    rows<{ reviewed_at: string }>(db.from("reviews").select("reviewed_at")),
    rows<{ created_at: string }>(db.from("posts").select("created_at").not("author_id", "is", null)),
    rows<{ created_at: string }>(db.from("seller_enquiries").select("created_at")),
    rows<{ created_at: string }>(db.from("lab_reports").select("created_at")),
    rows<{ user_id: string }>(db.from("push_subscriptions").select("user_id")),
  ]);
  const now = Date.now(), DAY = 86_400_000;
  const within = (ts: string | null | undefined, days: number) => !!ts && now - Date.parse(ts) <= days * DAY;
  const distinct = (list: { patient_id: string; created_at: string }[], days: number) => new Set(list.filter((l) => within(l.created_at, days)).map((l) => l.patient_id)).size;

  const days: string[] = [];
  for (let i = 13; i >= 0; i--) days.push(istDay(new Date(now - i * DAY).toISOString()));
  const byDay = (list: (string | null)[]) => {
    const m = new Map<string, number>();
    for (const ts of list) if (ts) { const d = istDay(ts); m.set(d, (m.get(d) ?? 0) + 1); }
    return (d: string) => m.get(d) ?? 0;
  };
  const signups = byDay(users.map((u) => u.created_at)), logsD = byDay(logs.map((l) => l.created_at)),
    plansD = byDay(plans.map((p) => p.created_at)), fbD = byDay(feedback.map((f) => f.created_at));

  return {
    users: {
      total: users.length,
      patients: users.filter((u) => u.role === "patient").length,
      doctors: users.filter((u) => u.role === "doctor").length,
      unfinished: users.filter((u) => !u.role).length,
      new7: users.filter((u) => within(u.created_at, 7)).length,
      new30: users.filter((u) => within(u.created_at, 30)).length,
      signedIn7: users.filter((u) => within(u.last_sign_in_at, 7)).length,
      byProvider: Object.entries(users.reduce<Record<string, number>>((m, u) => ({ ...m, [u.provider]: (m[u.provider] ?? 0) + 1 }), {})),
    },
    logging: { total: logs.length, last7: logs.filter((l) => within(l.created_at, 7)).length, loggers7: distinct(logs, 7), loggers30: distinct(logs, 30) },
    plans: { total: plans.length, joined: plans.filter((p) => p.status !== "invited").length, reviews: reviews.length },
    other: { posts: posts.length, enquiries: enquiries.length, reports: reports.length, reminders: new Set(pushes.map((p) => p.user_id)).size },
    daily: days.map((d) => ({ day: d, signups: signups(d), logs: logsD(d), plans: plansD(d), feedback: fbD(d) })).reverse(),
  };
}

/** Average rating and how often each "what got in the way" chip was tapped. */
export function feedbackSummary(list: FeedbackRow[]) {
  const avg = list.length ? list.reduce((s, f) => s + f.rating, 0) / list.length : null;
  const reasons = new Map<string, number>();
  for (const f of list) for (const r of f.reasons) reasons.set(r, (reasons.get(r) ?? 0) + 1);
  const stars = [5, 4, 3, 2, 1].map((n) => ({ n, count: list.filter((f) => f.rating === n).length }));
  const DAY = 86_400_000, now = Date.now();
  const avgIn = (from: number, to: number) => {
    const w = list.filter((f) => { const age = now - Date.parse(f.created_at); return age >= from * DAY && age < to * DAY; });
    return w.length ? { avg: w.reduce((s, f) => s + f.rating, 0) / w.length, n: w.length } : null;
  };
  return { count: list.length, avg, stars, thisWeek: avgIn(0, 7), lastWeek: avgIn(7, 14), top: [...reasons.entries()].sort((a, b) => b[1] - a[1]) };
}
