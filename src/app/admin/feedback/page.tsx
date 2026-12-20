import { requireAdmin, istDay } from "@/lib/admin";
import { shortDate } from "@/lib/dates";
import { REASON_LABELS, type Reason } from "@/lib/feedback";
import { feedbackSummary, loadFeedback, loadUsers } from "../load";
import { Bar } from "../ui";

export const metadata = { title: "Feedback · Admin · Careline" };

export default async function AdminFeedback(props: PageProps<"/admin/feedback">) {
  const sp = await props.searchParams;
  const role = typeof sp.role === "string" ? sp.role : "";
  const stars = typeof sp.stars === "string" ? sp.stars : "";
  const reason = typeof sp.reason === "string" ? sp.reason : "";
  const { db } = await requireAdmin();
  const [all, users] = await Promise.all([loadFeedback(db), loadUsers(db)]);
  const email = new Map(users.map((u) => [u.id, u.email]));
  const list = all.filter((f) =>
    (!role || f.role === role) &&
    (!stars || (stars === "low" ? f.rating <= 3 : f.rating === Number(stars))) &&
    (!reason || f.reasons.includes(reason)));
  const sum = feedbackSummary(list);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[34px]">Feedback</h1>
        <p className="text-whisper">{sum.count} entries · average {sum.avg?.toFixed(1) ?? "–"} / 5</p>
      </div>
      <form className="flex flex-wrap gap-2 items-end">
        <div><label htmlFor="role" className="field-label">From</label>
          <select id="role" name="role" defaultValue={role} className="field w-40"><option value="">Everyone</option><option value="patient">Patients</option><option value="doctor">Doctors</option></select></div>
        <div><label htmlFor="stars" className="field-label">Rating</label>
          <select id="stars" name="stars" defaultValue={stars} className="field w-40"><option value="">Any</option><option value="low">3 or less</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select></div>
        <div><label htmlFor="reason" className="field-label">Got in the way</label>
          <select id="reason" name="reason" defaultValue={reason} className="field w-56"><option value="">Any</option>{Object.entries(REASON_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <button className="btn btn-quiet">Filter</button>
      </form>

      {sum.top.length > 0 && (
        <div className="pb-card p-6 space-y-2 max-w-2xl">{sum.top.map(([r, n]) => <Bar key={r} label={REASON_LABELS[r as Reason] ?? r} count={n} max={sum.top[0][1]} />)}</div>
      )}

      <ul className="space-y-3">
        {list.map((f) => (
          <li key={f.id} className="pb-card p-5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-soon text-[18px] tracking-wider" aria-label={`${f.rating} stars`}>{"★".repeat(f.rating)}<span className="text-hairline">{"★".repeat(5 - f.rating)}</span></span>
              <span className="text-[14px] text-whisper">{f.role} · {email.get(f.user_id) ?? "deleted account"} · {shortDate(istDay(f.created_at))} {istDay(f.created_at).slice(0, 4)}{f.page ? ` · on ${f.page}` : ""}</span>
            </div>
            {f.reasons.length > 0 && <div className="flex flex-wrap gap-1.5 mt-2">{f.reasons.map((r) => <span key={r} className="rounded-full bg-accent-soft text-accent text-[13px] px-3 py-1">{REASON_LABELS[r as Reason] ?? r}</span>)}</div>}
            {f.note && <p className="mt-2 text-[15px]">{f.note}</p>}
          </li>
        ))}
        {!list.length && <li className="text-whisper">No feedback matches.</li>}
      </ul>
    </div>
  );
}
