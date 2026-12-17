import { Enter } from "@/components/motion";
import { NewPlanForm } from "@/app/doctor/new/NewPlanForm";
import { DemoShell } from "../../DemoShell";

export default function DemoNewPlan() {
  return (
    <DemoShell role="doctor" name="Meera Iyer">
      <div className="max-w-xl">
        <Enter>
          <h1 className="text-[34px] sm:text-[44px]">New follow-up plan</h1>
          <p className="text-whisper mt-1 mb-8">About a minute. You&apos;ll get an invite to send on WhatsApp.</p>
        </Enter>
        <NewPlanForm demo base="/demo" />
      </div>
    </DemoShell>
  );
}
