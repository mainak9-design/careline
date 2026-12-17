import { AppHeader } from "@/components/AppHeader";
import { AnalyticsBoot } from "@/components/Analytics";
import { requireRole } from "@/lib/data";

// Always rendered per request: these pages depend on the signed-in user.
export const dynamic = "force-dynamic";

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await requireRole("patient");
  return (
    <>
      <AnalyticsBoot userId={user.id} role="patient" />
      <AppHeader role="patient" name={profile.full_name} />
      <main id="main" className="mx-auto max-w-5xl px-5 sm:px-8 pt-8 pb-28 sm:pb-16">{children}</main>
    </>
  );
}
