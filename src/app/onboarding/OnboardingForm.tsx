"use client";
import { useActionState, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Doctor01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { saveProfile, type ActionResult } from "@/app/actions";
import { Icon } from "@/components/Icon";
import { PebbleShape } from "@/components/Pebble";
import { track } from "@/lib/analytics";

export function OnboardingForm({ defaultName, next, lockPatient }: { defaultName: string; next: string; lockPatient: boolean }) {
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
        {role && (
          <motion.div key="details" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="space-y-6 overflow-hidden">
            <div>
              <label htmlFor="full_name" className="field-label">{role === "doctor" ? "Your name as patients know it" : "Your name"}</label>
              <input id="full_name" name="full_name" className="field" defaultValue={defaultName} maxLength={80} required autoComplete="name"
                aria-invalid={!!err("full_name")} aria-describedby={err("full_name") ? "full_name-err" : undefined} />
              {err("full_name") && <p id="full_name-err" role="alert" className="field-error">{err("full_name")}</p>}
            </div>
            {role === "doctor" ? (
              <>
                <div>
                  <label htmlFor="clinic" className="field-label">Clinic</label>
                  <input id="clinic" name="clinic" className="field" maxLength={120} required autoComplete="organization" aria-invalid={!!err("clinic")} />
                  {err("clinic") && <p role="alert" className="field-error">{err("clinic")}</p>}
                </div>
                <div>
                  <label htmlFor="registration_no" className="field-label">Medical registration number</label>
                  <input id="registration_no" name="registration_no" className="field" maxLength={40} required aria-invalid={!!err("registration_no")} aria-describedby="reg-hint" />
                  <p id="reg-hint" className="field-hint mt-1.5">Shown to patients as self-declared. Careline does not verify it in this version.</p>
                  {err("registration_no") && <p role="alert" className="field-error">{err("registration_no")}</p>}
                </div>
              </>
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
