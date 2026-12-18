"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/data";
import type { Community, CommunityResult, Post, Reply } from "@/lib/community-types";
import { sendPush } from "@/lib/push";

/* ---------------- community ---------------- */

const ERRORS: Record<string, string> = {
  not_signed_in: "Please sign in again.",
  patients_only: "The community is for patients aged 18 and over.",
  blocked_links: "Links aren't allowed here, to keep everyone safe and anonymous.",
  blocked_phone: "Phone numbers aren't allowed here, to protect your privacy.",
  blocked_email: "Email addresses aren't allowed here, to protect your privacy.",
  blocked_words: "Please keep it kind. Some words aren't allowed here.",
  rate_limited: "You've posted a lot today. Take a breather and try again tomorrow.",
  bad_length: "Write between 2 and 1,000 characters.",
  bad_name: "Give the community a name of 3 to 40 characters.",
  bad_description: "Keep the description under 160 characters.",
  not_found: "That community or post isn't available any more.",
};
const friendly = (msg?: string) => {
  const key = Object.keys(ERRORS).find((k) => msg?.includes(k));
  return key ? ERRORS[key] : "Something went wrong. Please try again.";
};

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<CommunityResult<T>> {
  const { supabase, user } = await getSession();
  if (!supabase || !user) return { ok: false, error: ERRORS.not_signed_in };
  const { data, error } = await supabase.rpc(fn, args);
  if (error) return { ok: false, error: friendly(error.message) };
  return { ok: true, data: data as T };
}

export async function myHandle() { return rpc<{ handle: string }[]>("community_me"); }
export async function listCommunities() { return rpc<Community[]>("community_list"); }
export async function loadFeed(slug: string | null) { return rpc<Post[]>("community_feed", { p_slug: slug, p_limit: 40 }); }
export async function loadReplies(postId: string) { return rpc<Reply[]>("reply_list", { p_post: postId }); }

export async function createPost(slug: string, body: string) {
  const r = await rpc<{ id: string; needs_care: boolean }[]>("post_create", { p_slug: slug, p_body: body });
  if (r.ok) revalidatePath("/patient/community", "layout");
  return r;
}
export async function deletePost(id: string) {
  const r = await rpc("post_delete", { p_id: id });
  if (r.ok) revalidatePath("/patient/community", "layout");
  return r;
}
export async function createReply(postId: string, body: string) { return rpc<{ id: string; needs_care: boolean }[]>("reply_create", { p_post: postId, p_body: body }); }
export async function deleteReply(id: string) { return rpc("reply_delete", { p_id: id }); }
export async function react(postId: string, kind: "metoo" | "hug", on: boolean) { return rpc("react", { p_post: postId, p_kind: kind, p_on: on }); }
export async function reportContent(type: "post" | "reply", id: string, reason: string) { return rpc("report", { p_type: type, p_id: id, p_reason: reason }); }
export async function joinCommunity(slug: string, join: boolean) {
  const r = await rpc("community_join", { p_slug: slug, p_join: join });
  if (r.ok) revalidatePath("/patient/community", "layout");
  return r;
}
export async function createCommunity(name: string, description: string, metric: string) {
  const r = await rpc<string>("community_create", { p_name: name, p_description: description, p_metric: metric });
  if (r.ok) revalidatePath("/patient/community", "layout");
  return r;
}
export async function communityActivity(since: string) {
  return rpc<{ new_replies: number; new_reactions: number; joined_count: number }[]>("community_activity", { p_since: since });
}

/* ---------------- reminders ---------------- */

type Sub = { endpoint: string; keys: { p256dh: string; auth: string } };

export async function saveReminder(sub: Sub, slot: "morning" | "evening"): Promise<CommunityResult> {
  const { supabase, user } = await getSession();
  if (!supabase || !user) return { ok: false, error: ERRORS.not_signed_in };
  if (!sub?.endpoint?.startsWith("https://") || !sub.keys?.p256dh || !sub.keys?.auth) return { ok: false, error: "This browser didn't give a valid subscription." };
  if (slot !== "morning" && slot !== "evening") return { ok: false, error: "Pick morning or evening." };
  await supabase.from("push_subscriptions").delete().eq("endpoint", sub.endpoint);
  const { error } = await supabase.from("push_subscriptions").insert({ user_id: user.id, endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth, slot });
  return error ? { ok: false, error: "Couldn't save your reminder. Run the 002 database update?" } : { ok: true };
}

export async function removeReminder(endpoint: string): Promise<CommunityResult> {
  const { supabase, user } = await getSession();
  if (!supabase || !user) return { ok: false, error: ERRORS.not_signed_in };
  await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint).eq("user_id", user.id);
  return { ok: true };
}

export async function myReminder(): Promise<CommunityResult<{ slot: "morning" | "evening"; endpoint: string } | null>> {
  const { supabase, user } = await getSession();
  if (!supabase || !user) return { ok: false, error: ERRORS.not_signed_in };
  const { data } = await supabase.from("push_subscriptions").select("slot, endpoint").eq("user_id", user.id).limit(1).maybeSingle();
  return { ok: true, data: (data as { slot: "morning" | "evening"; endpoint: string } | null) ?? null };
}

/** Sends one reminder to this device now, so she can see what it looks like. */
export async function testReminder(): Promise<CommunityResult> {
  const { supabase, user } = await getSession();
  if (!supabase || !user) return { ok: false, error: ERRORS.not_signed_in };
  const { data } = await supabase.from("push_subscriptions").select("endpoint, p256dh, auth").eq("user_id", user.id);
  if (!data?.length) return { ok: false, error: "Turn reminders on first." };
  const sent = await sendPush(data, { title: "Careline", body: "Your ten-second check-in is ready. How are you today?", url: "/patient" });
  return sent.ok > 0 ? { ok: true } : { ok: false, error: "The reminder couldn't be delivered. Try turning reminders off and on." };
}
