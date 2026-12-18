export type Community = {
  slug: string; name: string; description: string; emoji_metric: "pain" | "flow" | "mood" | "energy"; is_official: boolean;
  member_count: number; post_count: number; joined: boolean; last_post_at: string | null;
};
export type Post = {
  id: string; community_slug: string; community_name: string; author_handle: string; is_team: boolean; body: string;
  needs_care: boolean; created_at: string; metoo_count: number; hug_count: number; reply_count: number;
  my_metoo: boolean; my_hug: boolean; is_mine: boolean;
};
export type Reply = { id: string; author_handle: string; is_team: boolean; body: string; needs_care: boolean; created_at: string; is_mine: boolean };
export type CommunityResult<T = undefined> = { ok: boolean; error?: string; data?: T };
