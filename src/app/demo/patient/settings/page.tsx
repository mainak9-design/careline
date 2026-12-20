import { Download01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/Icon";
import { ReplayIntro } from "@/components/IntroStory";
import { Enter } from "@/components/motion";
import { DownloadSummary, ReminderCard } from "@/components/Engage";
import { InviteFriendCard } from "@/components/InviteFriend";
import { ShareControls } from "@/app/patient/settings/ShareControls";
import { shortDate } from "@/lib/dates";
import { demoPatient } from "@/lib/demo-data";
import { DemoShell } from "../../DemoShell";

export default function DemoSettings() {
  const { name, plans } = demoPatient("active");
  const p = plans[0];
  return (
    <DemoShell role="patient" name={name}>
      <div className="space-y-6 max-w-2xl">
        <Enter>
          <h1 className="text-[34px] sm:text-[44px]">Sharing &amp; data</h1>
          <p className="text-whisper mt-1">You decide who sees your logs. Changes take effect immediately.</p>
        </Enter>
        <section className="space-y-3">
          <h2 className="text-[22px]">Who can see your logs</h2>
          <div className="pb-card p-6">
            <p className="font-semibold">{p.doctor?.full_name}</p>
            <p className="text-whisper text-[15px] mb-4">{p.doctor?.clinic} · follow-up {shortDate(p.follow_up_date)}</p>
            <ShareControls planId={p.id} status="active" demo />
          </div>
        </section>
        <section className="space-y-3">
          <h2 className="text-[22px]">Reminders</h2>
          <ReminderCard demo />
        </section>
        <section className="pb-card p-6 space-y-3">
          <DownloadSummary href="/demo/patient/summary" />
        </section>
        <InviteFriendCard />
        <section className="pb-card p-6 space-y-3">
          <h2 className="text-[22px]">New to Careline?</h2>
          <p className="text-whisper">A 25-second tour of the pebbles, your jar and sharing.</p>
          <ReplayIntro />
        </section>
        <section className="pb-card p-6 space-y-3">
          <h2 className="text-[22px]">Your data</h2>
          <p className="text-whisper">Download everything as a file, or delete it all. Turned off in the demo.</p>
          <div className="flex flex-wrap gap-2">
            <span className="btn btn-quiet opacity-60" aria-disabled="true"><Icon icon={Download01Icon} size={18} />Download all my data (JSON)</span>
            <span className="btn btn-quiet text-urgent opacity-60" aria-disabled="true">Delete my data</span>
          </div>
        </section>
      </div>
    </DemoShell>
  );
}
