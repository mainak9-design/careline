import { notFound } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { demoPatient } from "@/lib/demo-data";
import { HomeView } from "@/app/patient/HomeView";

export const metadata = { title: "Preview · Careline", robots: { index: false } };

/** Development-only preview of the patient home with fictional data. 404 in production. */
export default async function DevPatient(props: PageProps<"/dev/patient">) {
  if (process.env.NODE_ENV !== "development") notFound();
  const sp = await props.searchParams;
  const d = demoPatient(sp.state === "new" ? "new" : "active");
  return (
    <>
      <AppHeader role="patient" name={d.name} />
      <main id="main" className="mx-auto max-w-5xl px-5 sm:px-8 pt-6 sm:pt-8 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:pb-16">
        <HomeView name={d.name} logs={d.logs} periods={d.periods} plans={d.plans} demo forceIntro={sp.intro === "1"} />
      </main>
    </>
  );
}
