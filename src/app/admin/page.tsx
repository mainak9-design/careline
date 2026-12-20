import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { shortDate } from "@/lib/dates";
import { REASON_LABELS, type Reason } from "@/lib/feedback";
import { feedbackSummary, loadFeedback, loadUsage, loadUsers } from "./load";
import { Bar, Stat } from "./ui";

const fmt = (n: number | null | undefined) => (n == null ? "–" : n.toFixed(1));

export default async function AdminOverview() {
  const { db } = await requireAdmin();
  const [users, feedback] = await Promise.all([loadUsers(db), loadFeedback(db)]);
  const u = await loadUsage(db, users, feedback);
  const fb = feedbackSummary(feedback);
  const ga = process.env.NEXT_PUBLIC_GA_ID;
  const posthog = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const trend = fb.thisWeek && fb.lastWeek ? fb.thisWeek.avg - fb.lastWeek.avg : null;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-[34px]">Overview</h1>
        <p className="text-whisper">Counts only. Health values never appear in the admin console.</p>
      </div>

      <section aria-labelledby="u-h" className="space-y-3">
        <h2 id="u-h" className="text-[22px]">People</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label="Accounts" value={u.users.total} sub={`${u.users.patients} patients · ${u.users.doctors} doctors${u.users.unfinished ? ` · ${u.users.unfinished} unfinished` : ""}`} />
          <Stat label="New in 7 days" value={u.users.new7} sub={`${u.users.new30} in 30 days`} />
          <Stat label="Signed in, 7 days" value={u.users.signedIn7} sub={u.users.byProvider.map(([p, n]) => `${p} ${n}`).join(" · ")} />
          <Stat label="Patients logging, 7 days" value={u.logging.loggers7} sub={`${u.logging.loggers30} in 30 days`} />
        </div>
      </section>

      <section aria-labelledby="a-h" className="space-y-3">
        <h2 id="a-h" className="text-[22px]">Activity</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Stat label="Days logged" value={u.logging.total} sub={`${u.logging.last7} in 7 days`} />
          <Stat label="Follow-up plans" value={u.plans.total} sub={`${u.plans.joined} joined · ${u.plans.reviews} reviews`} />
          <Stat label="Community posts" value={u.other.posts} sub={`${u.other.reminders} with reminders on`} />
          <Stat label="Lab reports" value={u.other.reports} sub={`${u.other.enquiries} seller enquiries`} />
        </div>
      </section>

      <section aria-labelledby="f-h" className="grid lg:grid-cols-[1fr_1.4fr] gap-3">
        <div className="pb-card p-6">
          <h2 id="f-h" className="text-[22px]">Feedback</h2>
          <p className="text-[44px] font-semibold tabular-nums leading-tight mt-2">{fmt(fb.avg)}<span className="text-[17px] font-normal text-whisper"> / 5 from {fb.count}</span></p>
          <p className="text-[14px] text-whisper">
            This week {fmt(fb.thisWeek?.avg)} ({fb.thisWeek?.n ?? 0}) · last week {fmt(fb.lastWeek?.avg)} ({fb.lastWeek?.n ?? 0})
            {trend != null && <span className={trend >= 0 ? "text-energy" : "text-urgent"}> · {trend >= 0 ? "▲" : "▼"} {Math.abs(trend).toFixed(1)}</span>}
          </p>
          <div className="space-y-2 mt-5">{fb.stars.map((s) => <Bar key={s.n} label={`${s.n} star${s.n > 1 ? "s" : ""}`} count={s.count} max={fb.count} />)}</div>
        </div>
        <div className="pb-card p-6">
          <h3 className="text-[22px]">What gets in the way</h3>
          <p className="text-[14px] text-whisper mb-4">Chips tapped on ratings under 5</p>
          {fb.top.length ? <div className="space-y-2">{fb.top.map(([r, n]) => <Bar key={r} label={REASON_LABELS[r as Reason] ?? r} count={n} max={fb.top[0][1]} />)}</div>
            : <p className="text-whisper">Nothing yet.</p>}
          <Link href="/admin/feedback" className="pb-link inline-block mt-4 min-h-11 font-medium">All feedback</Link>
        </div>
      </section>

      <section aria-labelledby="d-h" className="space-y-3">
        <h2 id="d-h" className="text-[22px]">Last 14 days</h2>
        <div className="pb-card overflow-x-auto">
          <table className="w-full text-[15px] tabular-nums">
            <thead className="text-left text-whisper text-[13px]"><tr>{["Day", "Sign-ups", "Days logged", "Plans", "Feedback"].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>{u.daily.map((d) => (
              <tr key={d.day} className="border-t border-hairline">
                <td className="px-5 py-2.5">{shortDate(d.day)}</td><td className="px-5">{d.signups}</td><td className="px-5">{d.logs}</td><td className="px-5">{d.plans}</td><td className="px-5">{d.feedback}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="g-h" className="pb-card p-6 space-y-3">
        <h2 id="g-h" className="text-[22px]">Analytics</h2>
        <p className="text-whisper">Screens, funnels and events (no health data) live in the analytics tools.</p>
        <div className="flex flex-wrap gap-2">
          <a className="btn btn-quiet" href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer">Google Analytics {ga ? `(${ga})` : "(off: set NEXT_PUBLIC_GA_ID)"}</a>
          <a className="btn btn-quiet" href={process.env.NEXT_PUBLIC_POSTHOG_HOST?.replace("i.posthog", "posthog") || "https://us.posthog.com"} target="_blank" rel="noopener noreferrer">PostHog {posthog ? "" : "(off)"}</a>
        </div>
      </section>
    </div>
  );
}
