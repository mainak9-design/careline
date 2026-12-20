"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const REG = /^[A-Za-z0-9/\- ]{3,40}$/;
function back(path: string, msg: string, ok = false): never { redirect(`${path}?${ok ? "ok" : "error"}=${encodeURIComponent(msg)}`); }

// ── Hospitals ──────────────────────────────────────────────────────

export async function addHospital(form: FormData) {
  const { db } = await requireAdmin();
  const name = str(form, "name"), city = str(form, "city"), address = str(form, "address"), phone = str(form, "phone");
  if (name.length < 2 || name.length > 120) back("/admin/hospitals", "Enter the hospital name (2–120 characters).");
  if (city.length < 2 || city.length > 60) back("/admin/hospitals", "Enter the city.");
  if (address.length > 200 || phone.length > 20) back("/admin/hospitals", "Address or phone is too long.");
  const { error } = await db.from("hospitals").insert({ name, city, address: address || null, phone: phone || null });
  if (error) back("/admin/hospitals", "Couldn't add the hospital. Has supabase/006 been run?");
  revalidatePath("/admin/hospitals");
  back("/admin/hospitals", `Added ${name}.`, true);
}

export async function setHospitalActive(form: FormData) {
  const { db } = await requireAdmin();
  await db.from("hospitals").update({ active: str(form, "active") === "1" }).eq("id", str(form, "id"));
  revalidatePath("/admin/hospitals");
}

// ── Approved gynaecologists ────────────────────────────────────────

export async function addDoctor(form: FormData) {
  const { db } = await requireAdmin();
  const email = str(form, "email").toLowerCase(), full_name = str(form, "full_name"), registration_no = str(form, "registration_no");
  const hospital_id = str(form, "hospital_id") || null, phone = str(form, "phone");
  if (!EMAIL.test(email) || email.length > 160) back("/admin/doctors", "Enter the email she signs in with.");
  if (full_name.length < 2 || full_name.length > 80) back("/admin/doctors", "Enter her name.");
  if (!REG.test(registration_no)) back("/admin/doctors", "Enter a registration number (3–40 letters or digits).");
  if (phone.length > 20) back("/admin/doctors", "Phone is too long.");
  const { error } = await db.from("approved_doctors").upsert({ email, full_name, registration_no, hospital_id, phone: phone || null, active: true }, { onConflict: "email" });
  if (error) back("/admin/doctors", "Couldn't add the doctor. Has supabase/006 been run?");
  await syncDoctorProfile(db, email);
  revalidatePath("/admin/doctors");
  back("/admin/doctors", `Approved ${email}. She can now sign in as a doctor.`, true);
}

export async function setDoctorActive(form: FormData) {
  const { db } = await requireAdmin();
  await db.from("approved_doctors").update({ active: str(form, "active") === "1" }).eq("id", str(form, "id"));
  revalidatePath("/admin/doctors");
}

/** Approve a request: add her to the list, with an existing hospital, a new one made from her request, or none. */
export async function approveRequest(form: FormData) {
  const { db } = await requireAdmin();
  const { data: rq } = await db.from("doctor_requests").select("*").eq("id", str(form, "id")).maybeSingle();
  if (!rq) back("/admin/doctors", "That request no longer exists.");
  let hospital_id: string | null = str(form, "hospital_id") || null;
  if (hospital_id === "new") {
    const { data: h, error } = await db.from("hospitals").insert({ name: rq.clinic, city: rq.city }).select("id").single();
    if (error) back("/admin/doctors", "Couldn't create the hospital.");
    hospital_id = h!.id;
  }
  const { error } = await db.from("approved_doctors").upsert({ email: rq.email, full_name: rq.full_name, registration_no: rq.registration_no, hospital_id, active: true }, { onConflict: "email" });
  if (error) back("/admin/doctors", "Couldn't approve the request.");
  await db.from("doctor_requests").update({ status: "approved" }).eq("id", rq.id);
  revalidatePath("/admin/doctors");
  back("/admin/doctors", `Approved ${rq.full_name}.`, true);
}

export async function declineRequest(form: FormData) {
  const { db } = await requireAdmin();
  await db.from("doctor_requests").update({ status: "declined" }).eq("id", str(form, "id"));
  revalidatePath("/admin/doctors");
}

/** If she already has a doctor profile (signed up before approvals), refresh her clinic and registration from the record. */
async function syncDoctorProfile(db: Awaited<ReturnType<typeof requireAdmin>>["db"], email: string) {
  const { data: rec } = await db.from("approved_doctors").select("registration_no, hospitals(name, city)").eq("email", email).maybeSingle();
  if (!rec) return;
  const { data: users } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const u = users?.users.find((x) => x.email?.toLowerCase() === email);
  if (!u) return;
  const h = rec.hospitals as unknown as { name: string; city: string } | null;
  await db.from("profiles").update({ registration_no: rec.registration_no, ...(h ? { clinic: `${h.name}, ${h.city}` } : {}) }).eq("id", u.id).eq("role", "doctor");
}
