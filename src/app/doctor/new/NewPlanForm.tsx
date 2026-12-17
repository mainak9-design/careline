"use client";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createPlan, type ActionResult } from "@/app/actions";
import { MetricPebble, METRIC_META } from "@/components/Pebble";
import { track } from "@/lib/analytics";
import { addDays, today } from "@/lib/dates";
import { METRICS, type Metric } from "@/lib/types";

const demoCreate = async (): Promise<ActionResult> => ({ ok: true, id: "priya" });

export function NewPlanForm({ demo = false, base = "" }: { demo?: boolean; base?: string }) {
  const router = useRouter();
  const t = today();
  const [state, action, pending] = useActionState<ActionResult, FormData>(demo ? demoCreate : createPlan, { ok: false });
  const [track_, setTrack] = useState<Metric[]>([...METRICS]);
  useEffect(() => {
    if (state.ok && state.id) { track("plan_created", { role: "doctor" }); router.push(`${base}/doctor/plans/${state.id}`); }
  }, [state, router, base]);
  const err = (f: string) => (state.field === f ? state.error : undefined);

  return (
    <form action={action} noValidate className="space-y-7">
      <div>
        <label htmlFor="patient_label" className="field-label">Patient&apos;s first name</label>
        <input id="patient_label" name="patient_label" className="field" maxLength={40} required aria-invalid={!!err("patient_label")} aria-describedby="label-hint" />
        <p id="label-hint" className="field-hint mt-1.5">Only you see this label. Use synthetic names while testing.</p>
        {err("patient_label") && <p role="alert" className="field-error">{err("patient_label")}</p>}
      </div>

      <fieldset>
        <legend className="field-label">What should she track?</legend>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2">
          {METRICS.map((m) => {
            const on = track_.includes(m);
            return (
              <label key={m} className={`pb-card cursor-pointer p-4 flex flex-col items-center gap-2 transition-all duration-200 hover:-translate-y-0.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${on ? "ring-2 ring-accent" : "opacity-70"}`}>
                <input type="checkbox" name={`track_${m}`} className="sr-only" checked={on} onChange={() => setTrack((v) => on ? v.filter((x) => x !== m) : [...v, m])} />
                <MetricPebble metric={m} size={44} />
                <span className="font-medium">{METRIC_META[m].label}</span>
              </label>
            );
          })}
        </div>
        {err("track") && <p role="alert" className="field-error">{err("track")}</p>}
      </fieldset>

      <div>
        <label htmlFor="follow_up_date" className="field-label">Follow-up date</label>
        <input id="follow_up_date" name="follow_up_date" type="date" className="field max-w-60" min={addDays(t, 7)} max={addDays(t, 183)} defaultValue={addDays(t, 84)} required aria-invalid={!!err("follow_up_date")} />
        <p className="field-hint mt-1.5">Between 1 week and 6 months from today.</p>
        {err("follow_up_date") && <p role="alert" className="field-error">{err("follow_up_date")}</p>}
      </div>

      {state.error && !state.field && <p role="alert" className="field-error">{state.error}</p>}
      <button className="btn btn-primary w-full sm:w-auto" disabled={pending}>{pending ? "Creating…" : "Create plan and invite"}</button>
    </form>
  );
}
