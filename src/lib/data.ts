import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import type { DailyLog, Period, Plan, Profile, ShareStatus } from "@/lib/types";
import type { LabResult } from "@/lib/labs";

/** The signed-in user, read from the verified sign-in token (no network call when the
 *  project uses asymmetric signing keys). The app only needs id and user_metadata. */
export type SessionUser = { id: string; email?: string; user_metadata: Record<string, unknown> };

/** Cached per request, so a layout and its page share one lookup. */
export const getSession = cache(async () => {
  if (!supabaseConfigured) return { supabase: null, user: null, profile: null } as const;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return { supabase, user: null, profile: null } as const;
  const user: SessionUser = { id: claims.sub, email: claims.email, user_metadata: (claims.user_metadata ?? {}) as Record<string, unknown> };
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return { supabase, user, profile: (profile as Profile | null) ?? null } as const;
});

/** For pages that need a signed-in user with a given role. */
export async function requireRole(role: "patient" | "doctor") {
  const s = await getSession();
  if (!s.supabase) redirect("/setup");
  if (!s.user) redirect("/login");
  if (!s.profile) redirect("/onboarding");
  if (s.profile.role !== role) redirect(s.profile.role === "doctor" ? "/doctor" : "/patient");
  return { supabase: s.supabase, user: s.user, profile: s.profile };
}

type Supa = NonNullable<Awaited<ReturnType<typeof getSession>>["supabase"]>;

export type DoctorApproval = { full_name: string; registration_no: string; hospital: string | null; city: string | null };

/** The signed-in user's approved-doctor record, or null (also null before supabase/006 has run). */
export async function myDoctorApproval(supabase: Supa): Promise<DoctorApproval | null> {
  const { data, error } = await supabase.rpc("my_doctor_approval");
  if (error || !Array.isArray(data) || !data.length) return null;
  return data[0] as DoctorApproval;
}

/** Her pending "approve me as a doctor" request, if she sent one. */
export async function myDoctorRequest(supabase: Supa): Promise<{ status: string; created_at: string } | null> {
  const { data } = await supabase.from("doctor_requests").select("status, created_at").maybeSingle();
  return data ?? null;
}

export async function loadHealth(supabase: Supa, patientId: string) {
  const [logs, periods] = await Promise.all([
    supabase.from("daily_logs").select("*").eq("patient_id", patientId).order("log_date", { ascending: true }),
    supabase.from("period_logs").select("*").eq("patient_id", patientId).order("start_date", { ascending: true }),
  ]);
  return {
    logs: ((logs.data ?? []) as DailyLog[]).map((l) => ({ ...l, signs: l.signs ?? [] })),
    periods: (periods.data ?? []) as Period[],
  };
}

export type PatientPlan = Plan & {
  doctor: { full_name: string; clinic: string | null } | null;
  share: { status: ShareStatus } | null;
  reviews: { reviewed_at: string; note: string | null }[];
};

export async function loadPatientPlans(supabase: Supa, patientId: string): Promise<PatientPlan[]> {
  const { data: plans } = await supabase.from("care_plans").select("*").eq("patient_id", patientId)
    .order("follow_up_date", { ascending: true });
  const list = (plans ?? []) as Plan[];
  if (!list.length) return [];
  const ids = list.map((p) => p.id);
  const [docs, shares, reviews] = await Promise.all([
    supabase.from("profiles").select("id, full_name, clinic").in("id", list.map((p) => p.doctor_id)),
    supabase.from("shares").select("plan_id, status").in("plan_id", ids),
    supabase.from("reviews").select("plan_id, reviewed_at, note").in("plan_id", ids).order("reviewed_at", { ascending: false }),
  ]);
  return list.map((p) => ({
    ...p,
    doctor: (docs.data ?? []).find((d) => d.id === p.doctor_id) ?? null,
    share: (shares.data ?? []).find((s) => s.plan_id === p.id) ?? null,
    reviews: (reviews.data ?? []).filter((r) => r.plan_id === p.id),
  })) as PatientPlan[];
}

export type LabReport = { id: string; report_date: string; file_path: string | null; results: LabResult[] };

/** Her lab reports, newest first. Empty (not an error) until supabase/005 has run, or while sharing is off for a doctor. */
export async function loadLabs(supabase: Supa, patientId: string): Promise<LabReport[]> {
  const [reps, res] = await Promise.all([
    supabase.from("lab_reports").select("id, report_date, file_path").eq("patient_id", patientId).order("report_date", { ascending: false }),
    supabase.from("lab_results").select("id, report_id, test, name, value, unit, ref_low, ref_high").eq("patient_id", patientId),
  ]);
  if (reps.error || res.error) return [];
  const n = (v: unknown) => (v === null || v === undefined ? null : Number(v));
  return (reps.data ?? []).map((r) => ({
    ...r,
    results: (res.data ?? []).filter((x) => x.report_id === r.id).map((x) => ({
      id: x.id, report_date: r.report_date, test: x.test, name: x.name, value: Number(x.value), unit: x.unit, ref_low: n(x.ref_low), ref_high: n(x.ref_high),
    })),
  }));
}
