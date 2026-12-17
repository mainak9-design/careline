"use client";
import { useState, useTransition } from "react";
import { deleteMyData } from "@/app/actions";
import { resetAnalytics, track } from "@/lib/analytics";

export function DeleteData() {
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (step === 0) return <button className="btn btn-quiet text-urgent" onClick={() => setStep(1)}>Delete my data</button>;
  return (
    <div className="rounded-[20px] border border-urgent/30 bg-urgent-soft p-5 space-y-3">
      <p className="font-semibold">This deletes all your logs, periods and sharing, and signs you out.</p>
      <p className="text-[15px]">It can&apos;t be undone. Anything your doctor already noted in their own records stays with them.</p>
      <label htmlFor="confirm-del" className="field-label">Type DELETE to confirm</label>
      <input id="confirm-del" className="field max-w-56" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
      <div className="flex gap-2">
        <button className="btn btn-danger" disabled={typed !== "DELETE" || pending}
          onClick={() => start(async () => { track("data_deleted", { role: "patient" }); resetAnalytics(); const r = await deleteMyData(); if (r && !r.ok) setError(r.error ?? "Retry."); })}>
          {pending ? "Deleting…" : "Delete everything"}
        </button>
        <button className="btn btn-quiet" onClick={() => { setStep(0); setTyped(""); }}>Cancel</button>
      </div>
      {error && <p role="alert" className="field-error">{error}</p>}
    </div>
  );
}
