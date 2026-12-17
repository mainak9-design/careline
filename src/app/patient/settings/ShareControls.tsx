"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setShare } from "@/app/actions";
import { track } from "@/lib/analytics";
import type { ShareStatus } from "@/lib/types";

const LABEL: Record<ShareStatus, string> = { active: "Sharing", paused: "Paused", stopped: "Stopped" };
const HELP: Record<ShareStatus, string> = {
  active: "Your doctor can see your logs and periods.",
  paused: "Your doctor sees that sharing is paused, and none of your data.",
  stopped: "Sharing has ended. Your doctor can't see your data.",
};

export function ShareControls({ planId, status, demo = false }: { planId: string; status: ShareStatus; demo?: boolean }) {
  const router = useRouter();
  const [current, setCurrent] = useState(status);
  const [confirmStop, setConfirmStop] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function change(next: ShareStatus) {
    setError(null);
    start(async () => {
      const r = demo ? { ok: true as const, error: undefined } : await setShare(planId, next);
      if (!r.ok) { setError(r.error ?? "Retry."); return; }
      setCurrent(next); setConfirmStop(false);
      track(next === "active" ? "sharing_turned_on" : next === "paused" ? "sharing_paused" : "sharing_stopped", { role: "patient" });
      router.refresh();
    });
  }

  return (
    <div>
      <p role="status" className="mb-4"><span className={`font-semibold ${current === "active" ? "text-energy" : "text-soon"}`}>{LABEL[current]}.</span> {HELP[current]}</p>
      <div className="flex flex-wrap gap-2">
        {current !== "active" && <button className="btn btn-primary" disabled={pending} onClick={() => change("active")}>Share my logs</button>}
        {current === "active" && <button className="btn btn-quiet" disabled={pending} onClick={() => change("paused")}>Pause sharing</button>}
        {current !== "stopped" && !confirmStop && <button className="btn btn-quiet" disabled={pending} onClick={() => setConfirmStop(true)}>Stop sharing</button>}
        {confirmStop && (
          <>
            <button className="btn btn-danger" disabled={pending} onClick={() => change("stopped")}>Yes, stop sharing</button>
            <button className="btn btn-quiet" onClick={() => setConfirmStop(false)}>Cancel</button>
          </>
        )}
      </div>
      {error && <p role="alert" className="field-error">{error}</p>}
    </div>
  );
}
