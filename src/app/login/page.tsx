import Link from "next/link";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/Brand";
import { SignInButtons } from "@/components/GoogleButton";
import { Moon } from "@/components/Moon";
import { JourneyWoman } from "@/components/PebbleWoman";
import { Enter, Float } from "@/components/motion";
import { getSession } from "@/lib/data";
import { homeFor, safeNext } from "@/lib/safe-next";

export const metadata = { title: "Sign in · Careline" };

export default async function LoginPage(props: PageProps<"/login">) {
  const sp = await props.searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : null);
  const s = await getSession();
  if (!s.supabase) redirect("/setup");
  if (s.user) redirect(next.startsWith("/admin") ? next : s.profile ? homeFor(s.profile.role, next) : `/onboarding?next=${encodeURIComponent(next)}`);
  const joining = next.startsWith("/join/");

  return (
    <main id="main" className="min-h-dvh grid place-items-center px-5 py-16">
      <Enter className="w-full max-w-sm text-center">
        <div className="flex justify-center mb-6"><Wordmark /></div>
        <div className="flex justify-center items-end gap-1 mb-6" aria-hidden="true">
          <Float delay={0.4}><JourneyWoman stage="teen" className="w-[46px] h-auto" /></Float>
          <Float><Moon size={84} /></Float>
          <Float delay={1.1}><JourneyWoman stage="later" className="w-[50px] h-auto" /></Float>
        </div>
        <h1 className="text-[32px] mb-3">{joining ? "Sign in to join your doctor" : "Welcome to Careline"}</h1>
        <p className="text-whisper mb-8">
          {joining ? "Use Google or Facebook. Nothing is shared until you choose to share it." : "Patients and doctors sign in with Google or Facebook. It takes a few seconds."}
        </p>
        <SignInButtons next={next} />
        {sp.error === "signin" && <p role="alert" className="field-error mt-4">Sign-in didn&apos;t finish. Please try again.</p>}
        <p className="text-[14px] text-whisper mt-8">By continuing you agree to the <Link href="/terms" className="pb-link">Terms</Link> and <Link href="/privacy" className="pb-link">Privacy policy</Link>. Careline is a symptom diary, not medical advice. In an emergency call 112.</p>
      </Enter>
    </main>
  );
}
