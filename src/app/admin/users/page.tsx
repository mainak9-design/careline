import { requireAdmin, istDay } from "@/lib/admin";
import { shortDate } from "@/lib/dates";
import { loadUsers } from "../load";

export const metadata = { title: "Users · Admin · Careline" };

const day = (ts: string | null) => (ts ? shortDate(istDay(ts)) + ` ${istDay(ts).slice(2, 4)}` : "–");

export default async function AdminUsers(props: PageProps<"/admin/users">) {
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const role = typeof sp.role === "string" ? sp.role : "";
  const { db } = await requireAdmin();
  const all = await loadUsers(db);
  const list = all.filter((u) =>
    (!role || (role === "unfinished" ? !u.role : u.role === role)) &&
    (!q || [u.email, u.name, u.clinic].some((v) => v?.toLowerCase().includes(q))));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[34px]">Users</h1>
        <p className="text-whisper">Account details and how much each person uses Careline. What they logged stays private to them and the doctor they share with.</p>
      </div>
      <form className="flex flex-wrap gap-2 items-end" role="search">
        <div><label htmlFor="q" className="field-label">Search</label><input id="q" name="q" defaultValue={q} className="field w-64" placeholder="Email, name or clinic" /></div>
        <div><label htmlFor="role" className="field-label">Role</label>
          <select id="role" name="role" defaultValue={role} className="field w-44">
            <option value="">Everyone</option><option value="patient">Patients</option><option value="doctor">Doctors</option><option value="unfinished">Didn&apos;t finish setup</option>
          </select></div>
        <button className="btn btn-quiet">Filter</button>
        <p className="text-whisper text-[14px] ml-auto self-center">{list.length} of {all.length}</p>
      </form>
      <div className="pb-card overflow-x-auto">
        <table className="w-full text-[14px]">
          <thead className="text-left text-whisper text-[13px]">
            <tr>{["Email", "Name", "Role", "Sign-in", "Joined", "Last sign-in", "Days logged", "Last log", "Plans", "Sharing", "Feedback"].map((h) => <th key={h} className="px-4 py-3 font-medium whitespace-nowrap">{h}</th>)}</tr>
          </thead>
          <tbody>
            {list.map((u) => (
              <tr key={u.id} className="border-t border-hairline align-top">
                <td className="px-4 py-2.5 break-all">{u.email ?? "–"}</td>
                <td className="px-4 py-2.5">{u.name ?? "–"}{u.clinic && <span className="block text-whisper text-[13px]">{u.clinic}</span>}</td>
                <td className="px-4 py-2.5">{u.role ?? <span className="text-soon">unfinished</span>}</td>
                <td className="px-4 py-2.5">{u.provider}</td>
                <td className="px-4 py-2.5 whitespace-nowrap tabular-nums">{day(u.created_at)}</td>
                <td className="px-4 py-2.5 whitespace-nowrap tabular-nums">{day(u.last_sign_in_at)}</td>
                <td className="px-4 py-2.5 tabular-nums">{u.role === "patient" ? u.logs : "–"}</td>
                <td className="px-4 py-2.5 whitespace-nowrap tabular-nums">{u.role === "patient" ? day(u.lastLog) : "–"}</td>
                <td className="px-4 py-2.5 tabular-nums">{u.role ? u.plans : "–"}</td>
                <td className="px-4 py-2.5">{u.sharing ?? "–"}</td>
                <td className="px-4 py-2.5 tabular-nums">{u.feedback || "–"}</td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={11} className="px-4 py-6 text-whisper">No one matches.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
