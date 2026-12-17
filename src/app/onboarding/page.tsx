import { redirect } from "next/navigation";
import { Wordmark } from "@/components/Brand";
import { Enter } from "@/components/motion";
import { getSession } from "@/lib/data";
import { safeNext } from "@/lib/safe-next";
import { OnboardingForm } from "./OnboardingForm";

export const metadata = { title: "Set up your account · Careline" };

export default async function OnboardingPage(props: PageProps<"/onboarding">) {
  const sp = await props.searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : null);
  const s = await getSession();
  if (!s.supabase) redirect("/setup");
  if (!s.user) redirect("/login");
  if (s.profile) {
    if (next.startsWith("/join/")) redirect(next);
    redirect(s.profile.role === "doctor" ? "/doctor" : "/patient");
  }
  const meta = s.user.user_metadata as { full_name?: string; name?: string };
  const joining = next.startsWith("/join/");

  return (
    <main id="main" className="min-h-dvh px-5 py-10 sm:py-16">
      <div className="mx-auto max-w-xl">
        <Wordmark />
        <Enter className="mt-10">
          <h1 className="text-[34px] sm:text-[40px] mb-3">{next.startsWith("/doctor") ? "Let\u2019s set up your account" : "Welcome. Let\u2019s keep this short."}</h1>
          <p className="text-whisper mb-10">{next.startsWith("/doctor") ? "One question, then you\u2019re in. You can\u2019t change this later." : "Your name and one check, then your first pebble. You can\u2019t change account type later."}</p>
          <OnboardingForm defaultName={meta.full_name ?? meta.name ?? ""} next={next} lockPatient={joining} />
        </Enter>
      </div>
    </main>
  );
}
