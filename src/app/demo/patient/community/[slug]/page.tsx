import { notFound } from "next/navigation";
import { CommunityView } from "@/app/patient/community/CommunityView";
import { demoCommunities, demoPosts, DEMO_HANDLE } from "@/lib/demo-community";
import { demoPatient } from "@/lib/demo-data";
import { DemoShell } from "../../../DemoShell";

export default async function DemoCommunityDetail(props: PageProps<"/demo/patient/community/[slug]">) {
  const { slug } = await props.params;
  const sp = await props.searchParams;
  let list = demoCommunities();
  if (!list.some((c) => c.slug === slug)) {
    // A community "created" in the demo lives only in the URL.
    if (typeof sp.new !== "string" || !/^[a-z0-9-]{3,48}$/.test(slug)) notFound();
    list = [{ slug, name: sp.new.slice(0, 40), description: "", emoji_metric: "mood", is_official: false, member_count: 1, post_count: 0, joined: true, last_post_at: null }, ...list];
  }
  return (
    <DemoShell role="patient" name={demoPatient("active").name}>
      <CommunityView key={slug} communities={list} posts={demoPosts().filter((p) => p.community_slug === slug)} handle={DEMO_HANDLE} slug={slug} demo base="/demo" />
    </DemoShell>
  );
}
