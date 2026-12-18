import Link from "next/link";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/Icon";
import { LabPanel } from "@/components/LabPanel";
import { Enter } from "@/components/motion";
import { loadHealth, loadLabs, requireRole } from "@/lib/data";
import { ReportScanner } from "./ReportScanner";
import { ReportList } from "./ReportList";

export const metadata = { title: "Lab reports · Careline" };

export default async function Reports() {
  const { supabase, user } = await requireRole("patient");
  const [{ logs }, reports] = await Promise.all([loadHealth(supabase, user.id), loadLabs(supabase, user.id)]);
  return (
    <div className="space-y-6 max-w-3xl">
      <Enter>
        <Link href="/patient/timeline" className="pb-link inline-flex items-center gap-1 text-[15px] min-h-11"><Icon icon={ArrowLeft01Icon} size={18} />Timeline</Link>
        <h1 className="text-[34px] sm:text-[44px] mt-2">Lab reports</h1>
        <p className="text-whisper mt-1">Your blood tests and check-ups, next to how you&apos;ve been feeling.</p>
      </Enter>
      <ReportScanner />
      {reports.length > 0 && <LabPanel reports={reports} logs={logs} fileHref={(id) => `/report-file/${id}`} />}
      <ReportList items={reports.map((r) => ({ id: r.id, report_date: r.report_date, file_path: r.file_path, count: r.results.length }))} />
    </div>
  );
}
