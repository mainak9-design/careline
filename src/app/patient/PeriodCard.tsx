"use client";
import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { endPeriod, savePeriod, type ActionResult } from "@/app/actions";
import { PebbleShape } from "@/components/Pebble";
import { track } from "@/lib/analytics";
import { addDays, daysBetween, shortDate, today } from "@/lib/dates";
import { demoHere } from "@/lib/demo-state";
import type { Period } from "@/lib/types";

const demoSave = async (): Promise<ActionResult> => ({ ok: true });

export function PeriodCard({ open, demo = false }: { open: Period | null; demo?: boolean }) {
  const router = useRouter();
  const t = today();
  const [state, action, pending] = useActionState<ActionResult, FormData>(demo ? demoSave : savePeriod, { ok: false });
  const [endDate, setEndDate] = useState(t);
  const [endErr, setEndErr] = useState<string | null>(null);
  const [ending, start] = useTransition();
  const [startInput, setStartInput] = useState(t);
  useEffect(() => {
    if (!state.ok) return;
    track("period_saved", { role: "patient" });
    if (demo) router.replace(demoHere({ period: startInput }), { scroll: false }); else router.refresh();
  }, [state, router, demo, startInput]);

  return (
    <div className="pb-card p-6 sm:p-8 h-full">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px]">Period</h2>
          <p className="text-whisper text-[15px]">{open ? `started ${shortDate(open.start_date)} · day ${daysBetween(open.start_date, t) + 1}` : "log when it starts and ends"}</p>
        </div>
        <PebbleShape colour="var(--pb-flow)" size={44} variant={1} rotate={8} />
      </div>
      {open ? (
        <form className="mt-6 flex flex-col sm:flex-row sm:items-end gap-3" noValidate onSubmit={(e) => {
          e.preventDefault();
          setEndErr(null);
          start(async () => {
            const r = demo ? { ok: true as const, error: undefined } : await endPeriod(open.id!, endDate);
            if (!r.ok) setEndErr(r.error ?? "Retry."); else { track("period_saved", { role: "patient" }); router.refresh(); }
          });
        }}>
          <div className="flex-1">
            <label htmlFor="end" className="field-label">It ended on</label>
            <input id="end" type="date" className="field" value={endDate} min={open.start_date} max={t} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <button className="btn btn-primary" disabled={ending}>{ending ? "Saving…" : "Mark as ended"}</button>
        </form>
      ) : (
        <form action={action} noValidate className="mt-6 grid sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="start_date" className="field-label">Started</label>
            <input id="start_date" name="start_date" type="date" className="field" value={startInput} onChange={(e) => setStartInput(e.target.value)} max={t} min={addDays(t, -365)} required aria-invalid={state.field === "start_date"} />
          </div>
          <div>
            <label htmlFor="end_date" className="field-label">Ended <span className="text-whisper font-normal">(if over)</span></label>
            <input id="end_date" name="end_date" type="date" className="field" max={t} aria-invalid={state.field === "end_date"} />
          </div>
          {state.error && <p role="alert" className="field-error sm:col-span-2">{state.error}</p>}
          {state.ok && <p role="status" className="text-energy text-[15px] sm:col-span-2">Saved.</p>}
          <button className="btn btn-quiet sm:col-span-2 sm:justify-self-start" disabled={pending}>{pending ? "Saving…" : "Log a period"}</button>
        </form>
      )}
      {endErr && <p role="alert" className="field-error">{endErr}</p>}
    </div>
  );
}
