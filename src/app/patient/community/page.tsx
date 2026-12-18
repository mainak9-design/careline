import type { Metadata } from "next";
import { CommunityView } from "./CommunityView";
import { loadCommunity } from "./load";

export const metadata: Metadata = { title: "Community · Careline" };

export default async function CommunityPage() {
  const d = await loadCommunity(null);
  return <CommunityView {...d} />;
}
