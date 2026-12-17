"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { markReviewed } from "@/app/actions";
import { track } from "@/lib/analytics";

export function ReviewForm({ planId, demo = false }: { planId: string; demo?: boolean }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form noValidate onSubmit={(e) => {
      e.preventDefault();
      start(async () => {
        const r = demo ? { ok: true as const, error: undefined } : await markReviewed(planId, note);
        if (!r.ok) { setMsg({ ok: false, text: r.error ?? "Retry." }); return; }
        track("summary_reviewed", { role: "doctor" });
        setNote(""); setMsg({ ok: true, text: "Marked as reviewed. She'll see it on her home screen." });
        router.refresh();
      });
    }}>
      <label htmlFor="review-note" className="field-label">Note to the patient <span className="text-whisper font-normal">(optional)</span></label>
      <textarea id="review-note" className="field min-h-24" maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Thanks for logging. Keep going until our visit." />
      <p className="field-hint text-right">{note.length}/300</p>
      {msg && <p role={msg.ok ? "status" : "alert"} className={msg.ok ? "text-energy text-[15px] mb-3" : "field-error mb-3"}>{msg.text}</p>}
      <button className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Mark as reviewed"}</button>
    </form>
  );
}
