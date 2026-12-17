"use client";
import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { joinPlan, type ActionResult } from "@/app/actions";
import { track } from "@/lib/analytics";

/** Consent screen: a calm zone, no playful motion. Sharing is off until she ticks it. */
export function JoinForm({ code, doctor }: { code: string; doctor: string }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<ActionResult, FormData>(joinPlan, { ok: false });
  useEffect(() => {
    if (state.ok) { track("invite_accepted", { role: "patient" }); router.push("/patient?joined=1"); }
  }, [state.ok, router]);

  return (
    <form action={(fd) => { if (fd.get("share") === "on") track("sharing_turned_on", { role: "patient" }); return action(fd); }} className="space-y-6">
      <input type="hidden" name="code" value={code} />
      <section aria-labelledby="share-h" className="pb-card p-6">
        <h2 id="share-h" className="text-[20px] mb-3">What Dr {doctor} will see if you share</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-[16px]">
          <li>Your daily logs: pain, flow, mood, energy, any warning signs you tick, and your notes</li>
          <li>The start and end dates of your periods</li>
          <li>A summary of how this cycle compares with the last</li>
        </ul>
        <p className="text-[15px] text-whisper mt-4">Only Dr {doctor} sees it, to prepare for your follow-up. You can pause or stop sharing at any time in Sharing &amp; data. Stopping does not remove anything the doctor has already noted in their own records.</p>
        <label className="flex items-start gap-3 mt-5 cursor-pointer">
          <input type="checkbox" name="share" className="mt-1 size-5 accent-[var(--pb-accent)]" />
          <span className="font-medium">Share my logs with Dr {doctor}</span>
        </label>
        <p className="field-hint mt-2 pl-8">Leave this unticked to join without sharing yet.</p>
      </section>
      {state.error && <p role="alert" className="field-error">{state.error}</p>}
      <button className="btn btn-primary w-full sm:w-auto" disabled={pending}>{pending ? "Joining…" : "Join Dr " + doctor}</button>
    </form>
  );
}
