"use client";
import { useState, useTransition } from "react";
import { Delete02Icon, File02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/Icon";
import { track } from "@/lib/analytics";
import { shortDate } from "@/lib/dates";
import { deleteReport } from "@/app/report-actions";

type Item = { id: string; report_date: string; file_path: string | null; count: number };

/** Her saved reports: open a kept original, or delete a report (values and file). */
export function ReportList({ items, demo = false }: { items: Item[]; demo?: boolean }) {
  const [confirm, setConfirm] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!items.length) return null;
  return (
    <section aria-labelledby="saved-h" className="pb-card p-6 sm:p-8">
      <h2 id="saved-h" className="text-[22px] mb-3">Saved reports</h2>
      <ul className="divide-y divide-hairline">
        {items.map((r) => (
          <li key={r.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">{shortDate(r.report_date)}</p>
              <p className="text-[14px] text-whisper">{r.count} {r.count === 1 ? "value" : "values"}{r.file_path ? " · original kept" : " · values only"}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {r.file_path && !demo && (
                <a href={`/report-file/${r.id}`} target="_blank" rel="noopener" className="btn btn-quiet"><Icon icon={File02Icon} size={18} />Open original</a>
              )}
              {confirm === r.id ? (
                <>
                  <button type="button" className="btn btn-danger" disabled={pending} onClick={() => start(async () => {
                    if (demo) { setConfirm(null); return; }
                    const res = await deleteReport(r.id);
                    if (!res.ok) setError(res.error ?? "Couldn't delete."); else track("report_deleted");
                    setConfirm(null);
                  })}>{pending ? "Deleting…" : "Delete report"}</button>
                  <button type="button" className="btn btn-quiet" onClick={() => setConfirm(null)}>Keep</button>
                </>
              ) : (
                <button type="button" className="btn btn-quiet" aria-label={`Delete the report from ${shortDate(r.report_date)}`} onClick={() => setConfirm(r.id)}><Icon icon={Delete02Icon} size={18} />Delete</button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {error && <p className="field-error" role="alert">{error}</p>}
    </section>
  );
}
