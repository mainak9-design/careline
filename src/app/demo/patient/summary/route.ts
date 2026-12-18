import { demoLabs, demoPatient } from "@/lib/demo-data";
import { pdfResponse } from "@/lib/pdf/render";

export async function GET() {
  const d = demoPatient("active");
  return pdfResponse({ name: `${d.name} (demo)`, logs: d.logs, periods: d.periods, doctor: d.plans[0].doctor?.full_name, followUp: d.plans[0].follow_up_date, labs: demoLabs().flatMap((r) => r.results) }, "demo-ananya");
}
