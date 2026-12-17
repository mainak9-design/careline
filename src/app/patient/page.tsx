import { loadHealth, loadPatientPlans, requireRole } from "@/lib/data";
import { HomeView } from "./HomeView";

export const metadata = { title: "Home · Careline" };

export default async function PatientHome(props: PageProps<"/patient">) {
  const sp = await props.searchParams;
  const { supabase, user, profile } = await requireRole("patient");
  const [{ logs, periods }, plans] = await Promise.all([loadHealth(supabase, user.id), loadPatientPlans(supabase, user.id)]);
  return <HomeView name={profile.full_name} logs={logs} periods={periods} plans={plans} joined={sp.joined === "1"} />;
}
