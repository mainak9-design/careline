import "server-only";
import { listCommunities, loadFeed, myHandle } from "@/app/engage-actions";

export async function loadCommunity(slug: string | null) {
  const [list, feed, me] = await Promise.all([listCommunities(), loadFeed(slug), myHandle()]);
  return {
    setupNeeded: !list.ok,
    communities: (list.data ?? []).map((c) => ({ ...c, member_count: Number(c.member_count), post_count: Number(c.post_count) })),
    posts: (feed.data ?? []).map((p) => ({ ...p, metoo_count: Number(p.metoo_count), hug_count: Number(p.hug_count), reply_count: Number(p.reply_count) })),
    handle: me.data?.[0]?.handle ?? "you",
  };
}
