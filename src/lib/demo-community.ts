import type { Community, Post, Reply } from "./community-types";
import { addDays, today } from "./dates";

/** Fictional community content for /demo only. Nothing here is a real person or a real post. */
const at = (daysAgo: number, h: number) => `${addDays(today(), -daysAgo)}T${String(h).padStart(2, "0")}:15:00+05:30`;

export const DEMO_HANDLE = "GentleLotus27";

export const demoCommunities = (): Community[] => [
  { slug: "periods-and-cramps", name: "Periods & cramps", description: "Heavy days, painful days, and what helps.", emoji_metric: "pain", is_official: true, member_count: 412, post_count: 96, joined: true, last_post_at: at(0, 9) },
  { slug: "pcos-pcod", name: "PCOS & PCOD", description: "Irregular cycles, diagnosis, and living well with PCOS.", emoji_metric: "flow", is_official: true, member_count: 538, post_count: 141, joined: true, last_post_at: at(0, 8) },
  { slug: "changing-body", name: "Changing body", description: "Perimenopause, menopause and the years around them.", emoji_metric: "energy", is_official: true, member_count: 203, post_count: 47, joined: false, last_post_at: at(1, 20) },
  { slug: "mood-and-mind", name: "Mood & mind", description: "Low days, PMS, anxiety, and looking after yourself.", emoji_metric: "mood", is_official: true, member_count: 317, post_count: 72, joined: false, last_post_at: at(1, 18) },
  { slug: "waiting-for-my-visit", name: "Waiting for my visit", description: "Between appointments: questions to ask and what to expect.", emoji_metric: "mood", is_official: true, member_count: 154, post_count: 38, joined: false, last_post_at: at(2, 11) },
  { slug: "pune-pcos-walkers", name: "Pune PCOS walkers", description: "Evening walks and gentle accountability.", emoji_metric: "energy", is_official: false, member_count: 23, post_count: 9, joined: false, last_post_at: at(3, 19) },
];

const p = (id: string, slug: string, name: string, handle: string, body: string, d: number, h: number, metoo: number, hug: number, replies: number, extra: Partial<Post> = {}): Post => ({
  id, community_slug: slug, community_name: name, author_handle: handle, is_team: false, body, needs_care: false, created_at: at(d, h),
  metoo_count: metoo, hug_count: hug, reply_count: replies, my_metoo: false, my_hug: false, is_mine: false, ...extra,
});

export const demoPosts = (): Post[] => [
  p("d1", "pcos-pcod", "PCOS & PCOD", "BraveFern61", "Got my PCOS diagnosis last month after two years of irregular cycles. Logging every day made the appointment so much easier. The doctor could actually see the gaps. Anyone else just starting out?", 0, 8, 24, 11, 3),
  p("d2", "periods-and-cramps", "Periods & cramps", "QuietRiver14", "Day 2 again and the cramps were a 7 this morning. Hot water bag and ginger tea helped a bit. What works for you?", 0, 9, 31, 8, 2),
  p("d3", "pcos-pcod", "PCOS & PCOD", "Careline team", "Welcome. Whether you were just diagnosed or have lived with PCOS for years, you're in good company here. What do you wish someone had told you earlier?", 6, 10, 52, 19, 0, { is_team: true }),
  p("d4", "periods-and-cramps", "Periods & cramps", "SteadyMoon38", "Small win: my pain average this cycle is lower than last cycle. Seeing it in numbers made me feel less crazy about it.", 1, 21, 18, 22, 1),
];

export const demoReplies: Record<string, Reply[]> = {
  d1: [
    { id: "r1", author_handle: "SoftPearl53", is_team: false, body: "Same here, diagnosed in March. It gets easier once you know what you're dealing with.", needs_care: false, created_at: at(0, 9), is_mine: false },
    { id: "r2", author_handle: "WarmComet19", is_team: false, body: "Writing down questions before the visit helped me a lot.", needs_care: false, created_at: at(0, 10), is_mine: false },
    { id: "r3", author_handle: "KindWillow72", is_team: false, body: "Welcome! You're not alone.", needs_care: false, created_at: at(0, 11), is_mine: false },
  ],
  d2: [
    { id: "r4", author_handle: "AmberShell40", is_team: false, body: "Gentle walking, honestly. And telling my doctor when the usual tablet stopped working.", needs_care: false, created_at: at(0, 10), is_mine: false },
    { id: "r5", author_handle: "LunarTide66", is_team: false, body: "Sending a hug. Day 2 is the worst for me too.", needs_care: false, created_at: at(0, 10), is_mine: false },
  ],
  d4: [{ id: "r6", author_handle: "MistyLily21", is_team: false, body: "That's a real win. Well done for keeping at it.", needs_care: false, created_at: at(1, 22), is_mine: false }],
};
