import { notFound } from "next/navigation";
import { CommunityView } from "../CommunityView";
import { loadCommunity } from "../load";

export default async function CommunityDetail(props: PageProps<"/patient/community/[slug]">) {
  const { slug } = await props.params;
  const d = await loadCommunity(slug);
  if (!d.setupNeeded && !d.communities.some((c) => c.slug === slug)) notFound();
  return <CommunityView {...d} slug={slug} key={slug} />;
}
