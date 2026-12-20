"use client";
import { useActionState, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Doctor01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { requestDoctorAccess, saveProfile, type ActionResult } from "@/app/actions";
import type { DoctorApproval } from "@/lib/data";
import { Icon } from "@/components/Icon";
import { PebbleShape } from "@/components/Pebble";
import { track } from "@/lib/analytics";

export function OnboardingForm({ defaultName, next, lockPatient, approval, requested, email }: { defaultName: string; next: string; lockPatient: boolean; approval: DoctorApproval | null; requested: string | null; email: string }) {
  const [role, setRole] = useState<"patient" | "doctor" | null>(lockPatient || !next.startsWith("/doctor") ? "patient" : "doctor");
  const [state, action, pending] = useActionState<ActionResult, FormData>(saveProfile, { ok: false });
  const err = (f: string) => (state.field === f ? state.error : undefined);

  const choices = [
    { id: "patient" as const, title: "I'm a patient", whisper: "track symptoms and share with my doctor", colour: "var(--pb-pain)", icon: UserIcon, v: 0 },
    { id: "doctor" as const, title: "I'm a doctor", whisper: "run follow-ups and review my patients' logs", colour: "var(--pb-mood)", icon: Doctor01Icon, v: 2 },
  ];

  return (
    <form action={(fd) => { if (role) track("role_selected", { role }); return action(fd); }} noValidate className="space-y-8">
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="role" value={role ?? ""} />
      <fieldset>
        <legend className="field-label mb-3">Who are you?</legend>
        <div className="grid sm:grid-cols-2 gap-3">
          {choices.map((c) => {
            const on = role === c.id;
            const disabled = lockPatient && c.id === "doctor";
            return (
              <button type="button" key={c.id} disabled={disabled} aria-pressed={on} onClick={() => setRole(c.id)}
                className={`pb-card text-left p-5 flex items-center gap-4 transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0 ${on ? "ring-2 ring-accent ring-offset-2 ring-offset-canvas" : ""}`}>
                <PebbleShape colour={c.colour} size={52} variant={c.v} iconNode={<Icon icon={c.icon} size={22} strokeWidth={2} />} />
                <span>
                  <span className="block font-semibold">{c.title}</span>
                  <span className="block text-[15px] text-whisper">{c.whisper}</span>
                </span>
              </button>
            );
          })}
        </div>
        {lockPatient && <p className="field-hint mt-3">You&apos;re joining from a doctor&apos;s invite, so this is a patient account.</p>}
        {err("role") && <p role="alert" className="field-error">{err("role")}</p>}
      </fieldset>

      <AnimatePresence initial={false}>
        {role === "doctor" && !approval && (
          <motion.div key="request" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <DoctorRequest defaultName={defaultName} requested={requested} email={email} />
          </motion.div>
        )}
        {role && (role === "patient" || approval) && (
          <motion.div key="details" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="space-y-6 overflow-hidden">
            <div>
              <label htmlFor="full_name" className="field-label">{role === "doctor" ? "Your name as patients know it" : "Your name"}</label>
              <input id="full_name" name="full_name" className="field" defaultValue={defaultName} maxLength={80} required autoComplete="name"
                aria-invalid={!!err("full_name")} aria-describedby={err("full_name") ? "full_name-err" : undefined} />
              {err("full_name") && <p id="full_name-err" role="alert" className="field-error">{err("full_name")}</p>}
            </div>
            {role === "doctor" ? (
              <div className="rounded-[20px] bg-accent-soft p-4 text-[15px]">
                <p className="font-medium">Approved by Careline</p>
                <p>{approval?.hospital ? `${approval.hospital}, ${approval.city}` : "No hospital linked yet"} · Reg. no. {approval?.registration_no}</p>
                <p className="text-whisper mt-1">Something wrong here? Contact the Careline team to change it.</p>
              </div>
            ) : (
              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" name="is_adult" className="mt-1 size-5 accent-[var(--pb-accent)]" aria-invalid={!!err("is_adult")} />
                <span>I am 18 or older. <span className="text-whisper">Careline is for adults in this version.</span></span>
              </label>
            )}
            {err("is_adult") && <p role="alert" className="field-error">{err("is_adult")}</p>}
            {state.error && !state.field && <p role="alert" className="field-error">{state.error}</p>}
            <button className="btn btn-primary w-full sm:w-auto" disabled={pending}>{pending ? "Saving…" : "Continue"}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

/** Not on the approved list yet: send the admin a request instead of creating a doctor account. */
function DoctorRequest({ defaultName, requested, email }: { defaultName: string; requested: string | null; email: string }) {
  const [state, action, pending] = useActionState<ActionResult, FormData>(requestDoctorAccess, { ok: false });
  const err = (f: string) => (state.field === f ? state.error : undefined);
  if (requested === "declined") return <p className="pb-card p-5">Careline couldn&apos;t approve this doctor account. Contact the Careline team if you think that&apos;s a mistake.</p>;
  if (state.ok || requested) return (
    <div className="pb-card p-5" role="status">
      <p className="font-semibold">Your request is with the Careline team</p>
      <p className="text-whisper text-[15px] mt-1">Once {email || "your email"} is approved, sign in again and you&apos;ll go straight to your follow-ups.</p>
    </div>
  );
  const fields = [
    { id: "full_name", label: "Your name as patients know it", def: defaultName, max: 80, auto: "name" },
    { id: "registration_no", label: "Medical registration number", def: "", max: 40, auto: "off" },
    { id: "clinic", label: "Hospital or clinic", def: "", max: 120, auto: "organization" },
    { id: "city", label: "City", def: "", max: 60, auto: "address-level2" },
  ];
  return (
    <form action={action} noValidate className="space-y-5">
      <div className="rounded-[20px] bg-soon-soft p-4 text-[15px]">
        <p className="font-medium">Careline doctors are approved by our team</p>
        <p>{email ? <>{email} isn&apos;t on the approved list yet.</> : "Your sign-in didn't share an email address."} Send your details and we&apos;ll check your registration.</p>
      </div>
      {fields.map((f) => (
        <div key={f.id}>
          <label htmlFor={`rq-${f.id}`} className="field-label">{f.label}</label>
          <input id={`rq-${f.id}`} name={f.id} className="field" defaultValue={f.def} maxLength={f.max} required autoComplete={f.auto} aria-invalid={!!err(f.id)} />
          {err(f.id) && <p role="alert" className="field-error">{err(f.id)}</p>}
        </div>
      ))}
      {state.error && !state.field && <p role="alert" className="field-error">{state.error}</p>}
      <button className="btn btn-primary w-full sm:w-auto" disabled={pending}>{pending ? "Sending…" : "Request access"}</button>
    </form>
  );
}
