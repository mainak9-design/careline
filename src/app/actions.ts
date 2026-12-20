"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomInt } from "node:crypto";
import { getSession, myDoctorApproval } from "@/lib/data";
import { addDays, daysBetween, today } from "@/lib/dates";
import { safeNext } from "@/lib/safe-next";
import { EXTRAS, METRICS, RELIEFS, SIGNS, type Extra, type Metric, type Relief, type ShareStatus, type Sign } from "@/lib/types";

export type ActionResult = { ok: boolean; error?: string; field?: string; id?: string };

const fail = (error: string, field?: string): ActionResult => ({ ok: false, error, field });
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

async function signedIn() {
  const s = await getSession();
  if (!s.supabase || !s.user) redirect("/login");
  return s;
}

// ── Onboarding ──────────────────────────────────────────────────────

export async function saveProfile(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase, user, profile } = await signedIn();
  if (profile) redirect(profile.role === "doctor" ? "/doctor" : "/patient");

  const role = str(form, "role");
  const fullName = str(form, "full_name");
  const next = safeNext(str(form, "next"), "");
  if (role !== "patient" && role !== "doctor") return fail("Choose whether you are a patient or a doctor.", "role");
  if (!fullName || fullName.length > 80) return fail("Enter your name (up to 80 characters).", "full_name");

  const row: Record<string, unknown> = { id: user.id, role, full_name: fullName };
  if (role === "doctor") {
    // Only gynaecologists the Careline admin has approved (by sign-in email). The database checks this too.
    const approval = await myDoctorApproval(supabase);
    if (!approval) return fail("Your email isn't on Careline's approved list yet. Request access below.", "role");
    row.clinic = approval.hospital ? `${approval.hospital}, ${approval.city}` : null;
    row.registration_no = approval.registration_no;
  } else {
    if (form.get("is_adult") !== "on") return fail("Careline is for adults (18+) in this version.", "is_adult");
    row.is_adult = true;
  }

  const { error } = await supabase.from("profiles").insert(row);
  if (error) return fail("We couldn't save your profile. Please try again.");
  redirect(next && next !== "/" ? next : role === "doctor" ? "/doctor" : "/patient");
}

/** A doctor who isn't approved yet asks the admin to add her. */
export async function requestDoctorAccess(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase, user, profile } = await signedIn();
  if (profile) return fail("Your account is already set up.");
  const email = (user.email ?? "").toLowerCase();
  if (!email) return fail("Your sign-in didn't share an email address. Sign in with Google, or with a Facebook account that has an email.");
  const fullName = str(form, "full_name");
  const reg = str(form, "registration_no");
  const clinic = str(form, "clinic");
  const city = str(form, "city");
  if (fullName.length < 2 || fullName.length > 80) return fail("Enter your name (up to 80 characters).", "full_name");
  if (!/^[A-Za-z0-9/\- ]{3,40}$/.test(reg)) return fail("Enter your registration number (3–40 letters or digits).", "registration_no");
  if (clinic.length < 2 || clinic.length > 120) return fail("Enter your hospital or clinic.", "clinic");
  if (city.length < 2 || city.length > 60) return fail("Enter your city.", "city");
  const { error } = await supabase.from("doctor_requests").insert({ user_id: user.id, email, full_name: fullName, registration_no: reg, clinic, city });
  if (error) return fail(error.code === "23505" ? "We already have your request." : "We couldn't send your request. Please try again.");
  revalidatePath("/onboarding");
  return { ok: true };
}

// ── Doctor: plans and invites ──────────────────────────────────────

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
const makeCode = () => Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("");
const inviteExpiry = () => new Date(Date.now() + 7 * 86_400_000).toISOString();

export async function createPlan(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase, user, profile } = await signedIn();
  if (profile?.role !== "doctor") return fail("Only doctors can create follow-up plans.");

  const label = str(form, "patient_label");
  const follow = str(form, "follow_up_date");
  const track = METRICS.filter((m) => form.get(`track_${m}`) === "on");

  if (!label || label.length > 40) return fail("Enter the patient's first name (up to 40 characters).", "patient_label");
  if (!track.length) return fail("Choose at least one thing to track.", "track");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(follow)) return fail("Choose a follow-up date.", "follow_up_date");
  const gap = daysBetween(today(), follow);
  if (gap < 7 || gap > 183) return fail("The follow-up must be between 1 week and 6 months from today.", "follow_up_date");

  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await supabase.from("care_plans").insert({
      doctor_id: user.id, patient_label: label, track_items: track, follow_up_date: follow,
      invite_code: makeCode(), invite_expires_at: inviteExpiry(),
    }).select("id").single();
    if (!error && data) {
      revalidatePath("/doctor");
      return { ok: true, id: data.id };
    }
    if (error?.code === "42501") return fail("Your doctor account isn't approved on Careline right now. Contact the Careline team.");
    if (error?.code !== "23505") return fail("We couldn't create the plan. Please try again.");
  }
  return fail("We couldn't create a unique invite code. Please try again.");
}

export async function renewInvite(planId: string): Promise<ActionResult> {
  const { supabase } = await signedIn();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { error, count } = await supabase.from("care_plans")
      .update({ invite_code: makeCode(), invite_expires_at: inviteExpiry() }, { count: "exact" })
      .eq("id", planId).eq("status", "invited").is("patient_id", null);
    if (!error) {
      revalidatePath(`/doctor/plans/${planId}`);
      return count ? { ok: true } : fail("This invite has already been used.");
    }
    if (error.code !== "23505") break;
  }
  return fail("We couldn't make a new code. Please try again.");
}

export async function markReviewed(planId: string, note: string): Promise<ActionResult> {
  const { supabase } = await signedIn();
  const clean = note.trim();
  if (clean.length > 300) return fail("Keep the note under 300 characters.", "note");
  const { error } = await supabase.from("reviews").insert({ plan_id: planId, note: clean || null });
  if (error) return fail("We couldn't mark this as reviewed. Please try again.");
  revalidatePath(`/doctor/plans/${planId}`);
  revalidatePath("/doctor");
  return { ok: true };
}

// ── Patient: joining and sharing ───────────────────────────────────

const JOIN_ERRORS: Record<string, string> = {
  invalid_code: "We couldn't find that code. Check it with your doctor.",
  used_code: "This code has already been used. Ask your doctor for a new one.",
  expired_code: "This code has expired. Ask your doctor for a new one.",
  not_a_patient: "This account is set up as a doctor. Sign in with a patient account to join.",
  own_plan: "You can't join your own plan.",
};

export async function joinPlan(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase } = await signedIn();
  const code = str(form, "code").toUpperCase();
  if (!/^[A-Z2-9]{6}$/.test(code)) return fail("Enter the 6-character code from your doctor.", "code");
  const share = form.get("share") === "on";
  const { error } = await supabase.rpc("join_plan", { p_code: code, p_share: share });
  if (error) {
    const key = Object.keys(JOIN_ERRORS).find((k) => error.message.includes(k));
    return fail(key ? JOIN_ERRORS[key] : "We couldn't join this plan. Please try again.", "code");
  }
  revalidatePath("/patient");
  return { ok: true };
}

export async function setShare(planId: string, status: ShareStatus): Promise<ActionResult> {
  const { supabase } = await signedIn();
  const { error } = await supabase.rpc("set_share_status", { p_plan: planId, p_status: status });
  if (error) return fail("We couldn't change sharing. Please try again.");
  revalidatePath("/patient", "layout");
  return { ok: true };
}

export async function deleteMyData(): Promise<ActionResult> {
  const { supabase, user } = await signedIn();
  // Kept report files first (the database function can't reach storage). Missing bucket = nothing to remove.
  const { data: files } = await supabase.storage.from("lab-reports").list(user.id, { limit: 1000 });
  if (files?.length) await supabase.storage.from("lab-reports").remove(files.map((f) => `${user.id}/${f.name}`));
  const { error } = await supabase.rpc("delete_my_data");
  if (error) return fail("We couldn't delete your data. Please try again.");
  await supabase.auth.signOut();
  redirect("/?deleted=1");
}

// ── Patient: logging ───────────────────────────────────────────────

export type LogInput = {
  log_date: string;
  values: Partial<Record<Metric, number | null>>;
  signs: Sign[];
  note: string;
  details?: { pads: number | null; clots: boolean | null; relief: Relief | null; extras: Extra[] };
};

export async function saveLog(input: LogInput): Promise<ActionResult> {
  const { supabase, user, profile } = await signedIn();
  if (profile?.role !== "patient") return fail("Only patients can log symptoms.");

  const t = today();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.log_date)) return fail("Choose a date.", "log_date");
  if (input.log_date > t) return fail("You can't log a day in the future.", "log_date");
  if (daysBetween(input.log_date, t) > 30) return fail("You can log up to 30 days back.", "log_date");

  const row: Record<string, unknown> = { patient_id: user.id, log_date: input.log_date, updated_at: new Date().toISOString() };
  let any = false;
  for (const m of METRICS) {
    const v = input.values[m];
    if (v === null || v === undefined) { row[m] = null; continue; }
    if (!Number.isInteger(v) || v < 0 || v > 10) return fail(`${m[0].toUpperCase() + m.slice(1)} must be a whole number from 0 to 10.`, m);
    row[m] = v;
    any = true;
  }
  const signs = input.signs.filter((s): s is Sign => (SIGNS as readonly string[]).includes(s));
  if (signs.length) any = true;
  row.signs = signs;
  const note = input.note.trim();
  if (note.length > 500) return fail("Keep your note under 500 characters.", "note");
  row.note = note || null;
  const d = input.details;
  const extra: Record<string, unknown> = {};
  if (d) {
    if (d.pads !== null && (!Number.isInteger(d.pads) || d.pads < 0 || d.pads > 40)) return fail("Changes must be a whole number from 0 to 40.", "pads");
    if (d.relief !== null && !(RELIEFS as readonly string[]).includes(d.relief)) return fail("Choose how pain relief went.", "relief");
    const extras = d.extras.filter((x): x is Extra => (EXTRAS as readonly string[]).includes(x));
    Object.assign(extra, { pads: d.pads, clots: d.clots, relief: d.relief, extras });
    if (d.pads !== null || d.clots !== null || d.relief !== null || extras.length) any = true;
  }
  if (!any) return fail("Pick at least one pebble or sign to log.", "values");

  let { error } = await supabase.from("daily_logs").upsert({ ...row, ...extra }, { onConflict: "patient_id,log_date" });
  // Until supabase/004 has run, the new columns don't exist: save the core log rather than nothing.
  if (error && Object.keys(extra).length && /column|schema cache/i.test(error.message)) {
    ({ error } = await supabase.from("daily_logs").upsert(row, { onConflict: "patient_id,log_date" }));
  }
  if (error) return fail("We couldn't save this. Check your connection and retry.");
  revalidatePath("/patient", "layout");
  return { ok: true };
}

export async function savePeriod(_: ActionResult, form: FormData): Promise<ActionResult> {
  const { supabase, user } = await signedIn();
  const start = str(form, "start_date");
  const end = str(form, "end_date") || null;
  const t = today();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) return fail("Choose the day your period started.", "start_date");
  if (start > t) return fail("The start date can't be in the future.", "start_date");
  if (daysBetween(start, t) > 365) return fail("Choose a start date within the last year.", "start_date");
  if (end && end < start) return fail("The end date must be on or after the start date.", "end_date");
  if (end && end > t) return fail("The end date can't be in the future.", "end_date");

  const { data: existing } = await supabase.from("period_logs").select("start_date, end_date").eq("patient_id", user.id);
  const overlaps = (existing ?? []).some((p) => {
    const pEnd = p.end_date ?? addDays(p.start_date, 7);
    const nEnd = end ?? start;
    return start <= pEnd && nEnd >= p.start_date;
  });
  if (overlaps) return fail("This overlaps a period you've already logged.", "start_date");

  const { error } = await supabase.from("period_logs").insert({ patient_id: user.id, start_date: start, end_date: end });
  if (error) return fail("We couldn't save this period. Please try again.");
  revalidatePath("/patient", "layout");
  return { ok: true };
}

export async function endPeriod(id: string, end: string): Promise<ActionResult> {
  const { supabase } = await signedIn();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(end) || end > today()) return fail("Choose a valid end date.", "end_date");
  const { data: p } = await supabase.from("period_logs").select("start_date").eq("id", id).maybeSingle();
  if (!p) return fail("We couldn't find that period.");
  if (end < p.start_date) return fail("The end date must be on or after the start date.", "end_date");
  const { error } = await supabase.from("period_logs").update({ end_date: end }).eq("id", id);
  if (error) return fail("We couldn't save the end date. Please try again.");
  revalidatePath("/patient", "layout");
  return { ok: true };
}

export async function deletePeriod(id: string): Promise<ActionResult> {
  const { supabase } = await signedIn();
  const { error } = await supabase.from("period_logs").delete().eq("id", id);
  if (error) return fail("We couldn't delete this period.");
  revalidatePath("/patient", "layout");
  return { ok: true };
}
