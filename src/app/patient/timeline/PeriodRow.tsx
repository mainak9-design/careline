"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { deletePeriod } from "@/app/actions";
import { Icon } from "@/components/Icon";
import { daysBetween, shortDate } from "@/lib/dates";
import type { Period } from "@/lib/types";

export function PeriodRow({ period, demo = false }: { period: Period; demo?: boolean }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const len = period.end_date ? daysBetween(period.start_date, period.end_date) + 1 : null;
  return (
    <li className="py-3 flex items-center justify-between gap-3">
      <span>{shortDate(period.start_date)} – {period.end_date ? shortDate(period.end_date) : "ongoing"}{len && <span className="text-whisper"> · {len} days</span>}</span>
      {confirm ? (
        <span className="flex gap-2">
          <button className="btn btn-danger !min-h-11 !px-4 text-[15px]" disabled={pending}
            onClick={() => start(async () => { if (!demo) { await deletePeriod(period.id!); router.refresh(); } setConfirm(false); })}>Delete</button>
          <button className="btn btn-quiet !min-h-11 !px-4 text-[15px]" onClick={() => setConfirm(false)}>Keep</button>
        </span>
      ) : (
        <button className="btn btn-quiet !min-h-11 !px-3" aria-label={`Delete period starting ${shortDate(period.start_date)}`} onClick={() => setConfirm(true)}>
          <Icon icon={Delete02Icon} size={18} />
        </button>
      )}
    </li>
  );
}
