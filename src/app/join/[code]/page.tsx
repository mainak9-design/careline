import Link from "next/link";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/Brand";
import { MetricPebble, METRIC_META } from "@/components/Pebble";
import { Enter } from "@/components/motion";
import { getSession } from "@/lib/data";
import { shortDate } from "@/lib/dates";
import type { Metric } from "@/lib/types";
import { JoinForm } from "./JoinForm";

export const metadata = { title: "Join your doctor · Careline" };

type Preview = { doctor_name: string; clinic: string | null; track_items: Metric[]; follow_up_date: string; state: "ok" | "used" | "expired" };

export default async function JoinPage(props: PageProps<"/join/[code]">) {
  const { code: raw } = await props.params;
  const code = decodeURIComponent(raw).toUpperCase();
  const s = await getSession();
  if (!s.supabase) redirect("/setup");

  const { data } = /^[A-Z2-9]{6}$/.test(code)
    ? await s.supabase.rpc("preview_invite", { p_code: code })
    : { data: null };
  const plan = (data as Preview[] | null)?.[0];

  return (
    <main id="main" className="min-h-dvh px-5 py-10 sm:py-16">
      <div className="mx-auto max-w-xl">
        <Wordmark />
        <Enter className="mt-10">
          {!plan || plan.state !== "ok" ? (
            <div className="pb-card p-8">
              <h1 className="text-[28px] mb-3">
                {!plan ? "We couldn't find that invite" : plan.state === "expired" ? "This invite has expired" : "This invite has already been used"}
              </h1>
              <p className="text-whisper mb-6">Ask your doctor for a new code. Codes work once and last 7 days.</p>
              <Link href={s.profile?.role === "patient" ? "/patient" : "/"} className="btn btn-quiet">Back to Careline</Link>
            </div>
          ) : (
            <>
              <p className="text-whisper mb-2">An invite from your doctor</p>
              <h1 className="text-[34px] sm:text-[40px] mb-3">Dr {plan.doctor_name.replace(/^Dr\.?\s*/i, "")} asked you to keep track</h1>
              <p className="text-whisper mb-8">{plan.clinic ? `${plan.clinic} · ` : ""}Follow-up around {shortDate(plan.follow_up_date)}</p>

              <div className="pb-card p-6 mb-8">
                <p className="font-medium mb-4">What to log, about ten seconds a day</p>
                <ul className="grid grid-cols-2 gap-4">
                  {plan.track_items.map((m) => (
                    <li key={m} className="flex items-center gap-3"><MetricPebble metric={m} size={40} /><span>{METRIC_META[m].label}</span></li>
                  ))}
                </ul>
              </div>

              {!s.user ? (
                <Link href={`/login?next=${encodeURIComponent(`/join/${code}`)}`} className="btn btn-primary w-full sm:w-auto">Sign in to join</Link>
              ) : !s.profile ? (
                <Link href={`/onboarding?next=${encodeURIComponent(`/join/${code}`)}`} className="btn btn-primary w-full sm:w-auto">Finish setting up to join</Link>
              ) : s.profile.role !== "patient" ? (
                <p className="pb-card p-5">You&apos;re signed in as a doctor. Sign out and use a patient account to join.</p>
              ) : (
                <JoinForm code={code} doctor={plan.doctor_name.replace(/^Dr\.?\s*/i, "")} />
              )}
            </>
          )}
        </Enter>
      </div>
    </main>
  );
}
