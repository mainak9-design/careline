import Link from "next/link";
import { Download01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/Icon";
import { Enter } from "@/components/motion";
import { DownloadSummary, ReminderCard } from "@/components/Engage";
import { ReplayIntro } from "@/components/IntroStory";
import { loadPatientPlans, requireRole } from "@/lib/data";
import { shortDate } from "@/lib/dates";
import { InviteFriendCard } from "@/components/InviteFriend";
import { DeleteData } from "./DeleteData";
import { ShareControls } from "./ShareControls";

export const metadata = { title: "Sharing & data · Careline" };

export default async function Settings() {
  const { supabase, user } = await requireRole("patient");
  const plans = (await loadPatientPlans(supabase, user.id)).filter((p) => p.share);
  return (
    <div className="space-y-6 max-w-2xl">
      <Enter>
        <h1 className="text-[34px] sm:text-[44px]">Sharing &amp; data</h1>
        <p className="text-whisper mt-1">You decide who sees your logs. Changes take effect immediately.</p>
      </Enter>

      <section aria-labelledby="share-h" className="space-y-3">
        <h2 id="share-h" className="text-[22px]">Who can see your logs</h2>
        {plans.length ? plans.map((p) => (
          <div key={p.id} className="pb-card p-6">
            <p className="font-semibold">Dr {p.doctor?.full_name.replace(/^Dr\.?\s*/i, "")}</p>
            <p className="text-whisper text-[15px] mb-4">{p.doctor?.clinic ? `${p.doctor.clinic} · ` : ""}follow-up {shortDate(p.follow_up_date)}</p>
            <ShareControls planId={p.id} status={p.share!.status} />
          </div>
        )) : <p className="text-whisper">No doctors connected. Nobody else can see your logs.</p>}
      </section>

      <section aria-labelledby="remind-h" className="space-y-3">
        <h2 id="remind-h" className="text-[22px]">Reminders</h2>
        <ReminderCard />
      </section>

      <InviteFriendCard />

      <section aria-labelledby="help-h" className="pb-card p-6 space-y-3">
        <h2 id="help-h" className="text-[22px]">New to Careline?</h2>
        <p className="text-whisper">A 25-second tour of the pebbles, your jar and sharing.</p>
        <ReplayIntro />
      </section>

      <section aria-labelledby="data-h" className="pb-card p-6 space-y-4">
        <h2 id="data-h" className="text-[22px]">Your data</h2>
        <div className="flex gap-2 flex-wrap"><DownloadSummary href="/patient/summary" />
        <a href="/patient/export" className="btn btn-quiet" download><Icon icon={Download01Icon} size={18} />Download all my data (JSON)</a></div>
        <DeleteData />
        <p className="text-[14px] text-whisper">How we handle your data: <Link href="/privacy" className="pb-link">Privacy policy</Link> · <Link href="/terms" className="pb-link">Terms</Link></p>
      </section>
    </div>
  );
}
