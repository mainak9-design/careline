import { requireAdmin, istDay } from "@/lib/admin";
import { shortDate } from "@/lib/dates";
import { addDoctor, approveRequest, declineRequest, setDoctorActive } from "../actions";
import { loadUsers } from "../load";
import { Flash } from "../ui";

export const metadata = { title: "Gynaecologists · Admin · Careline" };

type Hospital = { id: string; name: string; city: string; active: boolean };
type Doctor = { id: string; email: string; full_name: string; registration_no: string; phone: string | null; active: boolean; created_at: string; hospital_id: string | null };
type Request = { id: string; email: string; full_name: string; registration_no: string; clinic: string; city: string; status: string; created_at: string };

export default async function AdminDoctors(props: PageProps<"/admin/doctors">) {
  const sp = await props.searchParams;
  const { db } = await requireAdmin();
  const [h, d, r, users] = await Promise.all([
    db.from("hospitals").select("id, name, city, active").order("name"),
    db.from("approved_doctors").select("*").order("created_at", { ascending: false }),
    db.from("doctor_requests").select("*").eq("status", "new").order("created_at"),
    loadUsers(db),
  ]);
  const hospitals = (h.data ?? []) as Hospital[];
  const doctors = (d.data ?? []) as Doctor[];
  const requests = (r.data ?? []) as Request[];
  const hospitalName = new Map(hospitals.map((x) => [x.id, `${x.name}, ${x.city}`]));
  const byEmail = new Map(users.filter((u) => u.email).map((u) => [u.email!.toLowerCase(), u]));
  const missing = h.error || d.error;

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-[34px]">Gynaecologists</h1>
        <p className="text-whisper">Only emails on this list can sign up as a doctor and create follow-up plans. Switching one off stops new plans at once.</p>
      </div>
      <Flash ok={sp.ok} error={sp.error} />
      {missing && <p role="alert" className="rounded-[20px] bg-urgent-soft p-4">Run <code>supabase/006_feedback_doctors.sql</code> in Supabase first.</p>}

      {requests.length > 0 && (
        <section aria-labelledby="rq-h" className="space-y-3">
          <h2 id="rq-h" className="text-[22px]">Waiting for approval <span className="text-whisper">({requests.length})</span></h2>
          {requests.map((q) => (
            <div key={q.id} className="pb-card p-5 flex flex-col lg:flex-row lg:items-end gap-4">
              <div className="flex-1">
                <p className="font-semibold">{q.full_name} <span className="font-normal text-whisper">· {q.email}</span></p>
                <p className="text-[15px]">Reg. no. {q.registration_no} · {q.clinic}, {q.city}</p>
                <p className="text-[13px] text-whisper">Asked {shortDate(istDay(q.created_at))}. Check the registration with the medical council before approving.</p>
              </div>
              <form action={approveRequest} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={q.id} />
                <div><label htmlFor={`h-${q.id}`} className="field-label">Hospital</label>
                  <select id={`h-${q.id}`} name="hospital_id" className="field w-64" defaultValue="new">
                    <option value="new">New: {q.clinic}, {q.city}</option>
                    {hospitals.filter((x) => x.active).map((x) => <option key={x.id} value={x.id}>{x.name}, {x.city}</option>)}
                    <option value="">No hospital</option>
                  </select></div>
                <button className="btn btn-primary">Approve</button>
              </form>
              <form action={declineRequest}><input type="hidden" name="id" value={q.id} /><button className="btn btn-quiet">Decline</button></form>
            </div>
          ))}
        </section>
      )}

      <section aria-labelledby="add-h" className="pb-card p-6 space-y-4">
        <h2 id="add-h" className="text-[22px]">Add a gynaecologist</h2>
        <form action={addDoctor} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
          <div><label htmlFor="email" className="field-label">Sign-in email</label><input id="email" name="email" type="email" required maxLength={160} className="field" /></div>
          <div><label htmlFor="full_name" className="field-label">Name</label><input id="full_name" name="full_name" required maxLength={80} className="field" placeholder="Dr Meera Rao" /></div>
          <div><label htmlFor="registration_no" className="field-label">Registration number</label><input id="registration_no" name="registration_no" required maxLength={40} className="field" /></div>
          <div><label htmlFor="hospital_id" className="field-label">Hospital</label>
            <select id="hospital_id" name="hospital_id" className="field"><option value="">No hospital</option>{hospitals.filter((x) => x.active).map((x) => <option key={x.id} value={x.id}>{x.name}, {x.city}</option>)}</select></div>
          <div><label htmlFor="phone" className="field-label">Phone <span className="text-whisper font-normal">(optional)</span></label><input id="phone" name="phone" type="tel" maxLength={20} className="field" /></div>
          <button className="btn btn-primary">Approve this doctor</button>
        </form>
        <p className="field-hint">She must sign in with exactly this email (Google, or Facebook with the same email).</p>
      </section>

      <section aria-labelledby="list-h" className="space-y-3">
        <h2 id="list-h" className="text-[22px]">Approved <span className="text-whisper">({doctors.filter((x) => x.active).length})</span></h2>
        <div className="pb-card overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead className="text-left text-whisper text-[13px]"><tr>{["Name", "Email", "Reg. no.", "Hospital", "Signed up", "Plans", "Status", ""].map((x, i) => <th key={i} className="px-4 py-3 font-medium whitespace-nowrap">{x}</th>)}</tr></thead>
            <tbody>
              {doctors.map((x) => {
                const u = byEmail.get(x.email);
                return (
                  <tr key={x.id} className={`border-t border-hairline ${x.active ? "" : "opacity-55"}`}>
                    <td className="px-4 py-2.5">{x.full_name}{x.phone && <span className="block text-whisper text-[13px]">{x.phone}</span>}</td>
                    <td className="px-4 py-2.5 break-all">{x.email}</td>
                    <td className="px-4 py-2.5">{x.registration_no}</td>
                    <td className="px-4 py-2.5">{x.hospital_id ? hospitalName.get(x.hospital_id) ?? "–" : "–"}</td>
                    <td className="px-4 py-2.5">{u?.role === "doctor" ? "Yes" : u ? "Signed in, not set up" : "Not yet"}</td>
                    <td className="px-4 py-2.5 tabular-nums">{u?.role === "doctor" ? u.plans : "–"}</td>
                    <td className="px-4 py-2.5">{x.active ? "Approved" : "Switched off"}</td>
                    <td className="px-4 py-2.5">
                      <form action={setDoctorActive}><input type="hidden" name="id" value={x.id} /><input type="hidden" name="active" value={x.active ? "0" : "1"} />
                        <button className="pb-link min-h-11 font-medium">{x.active ? "Switch off" : "Approve again"}</button></form>
                    </td>
                  </tr>
                );
              })}
              {!doctors.length && <tr><td colSpan={8} className="px-4 py-6 text-whisper">No approved gynaecologists yet. Add one above.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
