import { CommunityView } from "@/app/patient/community/CommunityView";
import { demoCommunities, demoPosts, DEMO_HANDLE } from "@/lib/demo-community";
import { demoPatient } from "@/lib/demo-data";
import { DemoShell } from "../../DemoShell";

export default function DemoCommunity() {
  const joined = new Set(demoCommunities().filter((c) => c.joined || c.is_official).map((c) => c.slug));
  return (
    <DemoShell role="patient" name={demoPatient("active").name}>
      <CommunityView communities={demoCommunities()} posts={demoPosts().filter((p) => joined.has(p.community_slug))} handle={DEMO_HANDLE} demo base="/demo" />
    </DemoShell>
  );
}
