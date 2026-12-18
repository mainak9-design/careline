import Link from "next/link";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/Icon";
import { LabPanel } from "@/components/LabPanel";
import { Enter } from "@/components/motion";
import { ReportScanner } from "@/app/patient/reports/ReportScanner";
import { ReportList } from "@/app/patient/reports/ReportList";
import { demoLabs, demoPatient } from "@/lib/demo-data";
import { DemoShell } from "../../DemoShell";

export const metadata = { title: "Lab reports · Careline demo" };

export default function DemoReports() {
  const { name, logs } = demoPatient("active");
  const labs = demoLabs();
  return (
    <DemoShell role="patient" name={name}>
      <div className="space-y-6 max-w-3xl">
        <Enter>
          <Link href="/demo/patient/timeline" className="pb-link inline-flex items-center gap-1 text-[15px] min-h-11"><Icon icon={ArrowLeft01Icon} size={18} />Timeline</Link>
          <h1 className="text-[34px] sm:text-[44px] mt-2">Lab reports</h1>
          <p className="text-whisper mt-1">Her blood tests and check-ups, next to how she&apos;s been feeling. Demo: reading works for real, saving stores nothing.</p>
        </Enter>
        <ReportScanner demo sample="/demo/sample-lab-report.png" />
        <LabPanel reports={labs} logs={logs} fileHref={(id) => id} demo />
        <ReportList demo items={labs.map((r) => ({ id: r.id, report_date: r.report_date, file_path: r.file_path, count: r.results.length }))} />
      </div>
    </DemoShell>
  );
}
