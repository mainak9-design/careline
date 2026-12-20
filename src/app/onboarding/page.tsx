import { redirect } from "next/navigation";
import { Wordmark } from "@/components/Brand";
import { Enter, Float } from "@/components/motion";
import { JourneyWoman } from "@/components/PebbleWoman";
import { getSession, myDoctorApproval, myDoctorRequest } from "@/lib/data";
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
  const [approval, request] = joining ? [null, null] : await Promise.all([myDoctorApproval(s.supabase), myDoctorRequest(s.supabase)]);

  return (
    <main id="main" className="min-h-dvh px-5 py-10 sm:py-16">
      <div className="mx-auto max-w-xl">
        <Wordmark />
        <Enter className="mt-10">
          <div className="flex items-end gap-2 mb-5" aria-hidden="true">
            <Float><JourneyWoman stage="young" className="w-[52px] h-auto" /></Float>
            <Float delay={0.8}><JourneyWoman stage="midlife" className="w-[48px] h-auto" /></Float>
          </div>
          <h1 className="text-[34px] sm:text-[40px] mb-3">{next.startsWith("/doctor") ? "Let\u2019s set up your account" : "Welcome. Let\u2019s keep this short."}</h1>
          <p className="text-whisper mb-10">{next.startsWith("/doctor") ? "One question, then you\u2019re in. You can\u2019t change this later." : "Your name and one check, then your first pebble. You can\u2019t change account type later."}</p>
          <OnboardingForm defaultName={approval?.full_name ?? meta.full_name ?? meta.name ?? ""} next={next} lockPatient={joining} approval={approval} requested={request?.status ?? null} email={s.user.email ?? ""} />
        </Enter>
      </div>
    </main>
  );
}
