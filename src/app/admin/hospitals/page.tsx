import { requireAdmin } from "@/lib/admin";
import { addHospital, setHospitalActive } from "../actions";
import { Flash } from "../ui";

export const metadata = { title: "Hospitals · Admin · Careline" };

type Hospital = { id: string; name: string; city: string; address: string | null; phone: string | null; active: boolean };

export default async function AdminHospitals(props: PageProps<"/admin/hospitals">) {
  const sp = await props.searchParams;
  const { db } = await requireAdmin();
  const [h, d] = await Promise.all([
    db.from("hospitals").select("*").order("city").order("name"),
    db.from("approved_doctors").select("hospital_id").eq("active", true),
  ]);
  const hospitals = (h.data ?? []) as Hospital[];
  const doctorsAt = new Map<string, number>();
  for (const x of (d.data ?? []) as { hospital_id: string | null }[]) if (x.hospital_id) doctorsAt.set(x.hospital_id, (doctorsAt.get(x.hospital_id) ?? 0) + 1);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-[34px]">Hospitals</h1>
        <p className="text-whisper">A doctor&apos;s hospital shows on her account as her clinic. Switched-off hospitals can&apos;t be picked for new doctors.</p>
      </div>
      <Flash ok={sp.ok} error={sp.error} />
      {h.error && <p role="alert" className="rounded-[20px] bg-urgent-soft p-4">Run <code>supabase/006_feedback_doctors.sql</code> in Supabase first.</p>}

      <section aria-labelledby="add-h" className="pb-card p-6 space-y-4">
        <h2 id="add-h" className="text-[22px]">Add a hospital</h2>
        <form action={addHospital} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div><label htmlFor="name" className="field-label">Name</label><input id="name" name="name" required maxLength={120} className="field" /></div>
          <div><label htmlFor="city" className="field-label">City</label><input id="city" name="city" required maxLength={60} className="field" /></div>
          <div><label htmlFor="address" className="field-label">Address <span className="text-whisper font-normal">(optional)</span></label><input id="address" name="address" maxLength={200} className="field" /></div>
          <div><label htmlFor="phone" className="field-label">Phone <span className="text-whisper font-normal">(optional)</span></label><input id="phone" name="phone" type="tel" maxLength={20} className="field" /></div>
          <button className="btn btn-primary sm:col-span-2 lg:col-span-1 justify-self-start">Add hospital</button>
        </form>
      </section>

      <section aria-labelledby="list-h" className="space-y-3">
        <h2 id="list-h" className="text-[22px]">All hospitals <span className="text-whisper">({hospitals.length})</span></h2>
        <div className="pb-card overflow-x-auto">
          <table className="w-full text-[14px]">
            <thead className="text-left text-whisper text-[13px]"><tr>{["Name", "City", "Address", "Phone", "Doctors", "Status", ""].map((x, i) => <th key={i} className="px-4 py-3 font-medium">{x}</th>)}</tr></thead>
            <tbody>
              {hospitals.map((x) => (
                <tr key={x.id} className={`border-t border-hairline ${x.active ? "" : "opacity-55"}`}>
                  <td className="px-4 py-2.5 font-medium">{x.name}</td><td className="px-4 py-2.5">{x.city}</td>
                  <td className="px-4 py-2.5">{x.address ?? "–"}</td><td className="px-4 py-2.5">{x.phone ?? "–"}</td>
                  <td className="px-4 py-2.5 tabular-nums">{doctorsAt.get(x.id) ?? 0}</td>
                  <td className="px-4 py-2.5">{x.active ? "Active" : "Switched off"}</td>
                  <td className="px-4 py-2.5">
                    <form action={setHospitalActive}><input type="hidden" name="id" value={x.id} /><input type="hidden" name="active" value={x.active ? "0" : "1"} />
                      <button className="pb-link min-h-11 font-medium">{x.active ? "Switch off" : "Switch on"}</button></form>
                  </td>
                </tr>
              ))}
              {!hospitals.length && <tr><td colSpan={7} className="px-4 py-6 text-whisper">No hospitals yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
