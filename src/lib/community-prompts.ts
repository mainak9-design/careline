/**
 * "Question of the week" from the Careline team, one per community, rotating weekly.
 * Gives a new or quiet community something kind to answer on day one.
 * Rule: questions invite experience and coping, never medical advice or product names.
 */
const PROMPTS: Record<string, string[]> = {
  "periods-and-cramps": [
    "What's one small thing that makes a heavy day easier for you?",
    "How do you explain a bad cramp day to people at work or college?",
    "What do you wish you'd known about periods when you were younger?",
  ],
  "pcos-pcod": [
    "What helped most in the first month after your PCOS diagnosis?",
    "Which question do you wish you'd asked your doctor sooner?",
    "What's a gentle habit that has stuck for you?",
  ],
  "changing-body": [
    "What was the first change that made you think 'this might be perimenopause'?",
    "How do you look after your sleep these days?",
    "What would you tell a friend who is just starting this stage?",
  ],
  "mood-and-mind": [
    "What does a kind day off look like for you?",
    "Which small thing lifts you on a low day before your period?",
    "How do you let the people close to you know you need space?",
  ],
  "waiting-for-my-visit": [
    "What's the one thing you most want to ask at your next visit?",
    "How do you remember what to tell the doctor once you're in the room?",
    "What made a past appointment go well for you?",
  ],
};
const GENERAL = [
  "What made you smile this week?",
  "What's one thing you've learned about your body this year?",
  "Say hello: what brought you to this community?",
];

/** ISO-ish week number, so everyone sees the same question all week. */
export function weekNumber(d = new Date()) {
  const t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return Math.floor((t / 86400000 + 3) / 7);
}

export function questionOfWeek(slug: string | null, d = new Date()) {
  const list = (slug && PROMPTS[slug]) || GENERAL;
  return list[weekNumber(d) % list.length];
}

/** Show a size only once it reads as lively; a small number on day one makes a space look empty. */
export const SHOW_COUNT_FROM = 20;
export const SHOW_ACTIVE_FROM = 5;

/** Distinct people who posted in the last 7 days, from the posts already loaded. */
export function activeThisWeek(posts: { author_handle: string; created_at: string }[], now = Date.now()) {
  const since = now - 7 * 86400000;
  return new Set(posts.filter((p) => new Date(p.created_at).getTime() >= since).map((p) => p.author_handle)).size;
}
