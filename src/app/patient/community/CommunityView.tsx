"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Add01Icon, ArrowLeft01Icon, BubbleChatIcon, Delete02Icon, FavouriteIcon, Flag02Icon, SentIcon, Shield01Icon, UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/Icon";
import { MetricPebble } from "@/components/Pebble";
import { PebbleCircle } from "@/components/PebbleWoman";
import { track } from "@/lib/analytics";
import { blockedReason, needsCare, when } from "@/lib/community-rules";
import { activeThisWeek, questionOfWeek, SHOW_ACTIVE_FROM, SHOW_COUNT_FROM } from "@/lib/community-prompts";
import type { Community, Post, Reply } from "@/lib/community-types";
import { demoReplies } from "@/lib/demo-community";
import { METRICS, type Metric } from "@/lib/types";
import {
  createCommunity, createPost, createReply, deletePost, deleteReply, joinCommunity, loadReplies, react, reportContent,
} from "@/app/engage-actions";

const SEEN_KEY = "careline.community.seen";
const useInBrowser = () => useSyncExternalStore(() => () => {}, () => true, () => false);

type Props = {
  communities: Community[]; posts: Post[]; handle: string; slug?: string | null; demo?: boolean; base?: string; setupNeeded?: boolean;
};

export function CommunityView({ communities, posts: initial, handle, slug = null, demo = false, base = "", setupNeeded = false }: Props) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [posts, setPosts] = useState(initial);
  const [list, setList] = useState(communities);
  const [creating, setCreating] = useState(false);
  const current = slug ? list.find((c) => c.slug === slug) ?? null : null;
  const home = `${base}/patient/community`;

  // The "replies to your post" hook on Home counts from the last visit here.
  useEffect(() => { try { localStorage.setItem(SEEN_KEY, new Date().toISOString()); } catch {} }, []);

  if (setupNeeded) {
    return (
      <div className="space-y-6">
        <h1 className="text-[34px] sm:text-[44px]">Community</h1>
        <div className="pb-card p-6 sm:p-8">
          <h2 className="text-[22px]">Getting the community ready</h2>
          <p className="text-whisper mt-1">The community needs a one-time database update (supabase/002_community_reminders.sql). Once it&apos;s run, this page fills in.</p>
        </div>
      </div>
    );
  }

  const toggleJoin = async (c: Community) => {
    const join = !c.joined;
    setList((l) => l.map((x) => x.slug === c.slug ? { ...x, joined: join, member_count: x.member_count + (join ? 1 : -1) } : x));
    if (join) track("community_joined");
    if (!demo) { const r = await joinCommunity(c.slug, join); if (!r.ok) router.refresh(); }
  };

  const joined = list.filter((c) => c.joined);
  const qotw = questionOfWeek(current?.slug ?? null);
  const active = activeThisWeek(posts);
  const others = list.filter((c) => !c.joined);

  return (
    <div className="space-y-7">
      {current ? (
        <div className="space-y-4">
          <Link href={home} className="pb-link inline-flex items-center gap-1 min-h-11 font-medium"><Icon icon={ArrowLeft01Icon} size={18} />All communities</Link>
          <div className="flex items-start gap-4">
            <MetricPebble metric={current.emoji_metric} size={64} />
            <div className="flex-1 min-w-0">
              <h1 className="text-[30px] sm:text-[40px] leading-tight">{current.name}</h1>
              <p className="text-whisper">{current.description}</p>
              <p className="text-[14px] text-whisper mt-1">{current.member_count >= SHOW_COUNT_FROM ? `${current.member_count} members` : "A new, small community"}{current.is_official ? " · started by Careline" : " · started by a member"}</p>
            </div>
          </div>
          <button onClick={() => toggleJoin(current)} className={`btn ${current.joined ? "btn-quiet" : "btn-primary"}`}>{current.joined ? "Joined · leave" : "Join community"}</button>
        </div>
      ) : (
        <div>
          <div className="flex items-end justify-between gap-4">
            <h1 className="text-[34px] sm:text-[44px]">Community</h1>
            <PebbleCircle size={50} className="shrink-0" />
          </div>
          <p className="text-whisper text-[17px] mt-1 flex items-start gap-1.5">
            <Icon icon={Shield01Icon} size={18} className="mt-[3px] shrink-0" /><span>Anonymous and kind. Here you&apos;re <span className="font-semibold text-ink">{handle}</span>.</span>
          </p>
          {demo && <p className="text-[13px] text-whisper mt-1">Demo: these communities and posts are fictional.</p>}
        </div>
      )}

      {!current && (
        <section aria-labelledby="circles-h">
          <div className="flex items-end justify-between mb-3">
            <h2 id="circles-h" className="text-[22px]">Your communities</h2>
            <button onClick={() => setCreating(true)} className="btn btn-quiet !min-h-11 text-[15px]"><Icon icon={Add01Icon} size={18} />Start one</button>
          </div>
          <ul className="flex gap-3 overflow-x-auto snap-x -mx-5 px-5 pb-2 [scrollbar-width:none] sm:grid sm:grid-cols-3 lg:grid-cols-4 sm:mx-0 sm:px-0 sm:overflow-visible">
            {[...joined, ...others].map((c, i) => (
              <motion.li key={c.slug} className="snap-start shrink-0 sm:shrink" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link href={`${home}/${c.slug}`} className="pb-card block w-[190px] sm:w-auto h-full p-4">
                  <MetricPebble metric={c.emoji_metric} size={40} />
                  <p className="font-semibold mt-2 leading-snug">{c.name}</p>
                  <p className="text-[13px] text-whisper mt-0.5 line-clamp-2">{c.description}</p>
                  <p className={`text-[13px] mt-2 font-medium ${c.joined ? "text-accent" : "text-whisper"}`}>{c.joined ? "Joined" : c.member_count >= SHOW_COUNT_FROM ? `${c.member_count} members` : "New"}</p>
                </Link>
              </motion.li>
            ))}
          </ul>
        </section>
      )}

      <Composer communities={current ? [current] : list.filter((c) => c.joined || c.is_official)} handle={handle} demo={demo}
        onPosted={(p) => { setPosts((ps) => [p, ...ps]); if (current && !current.joined) setList((l) => l.map((x) => x.slug === current.slug ? { ...x, joined: true } : x)); }} />

      <section aria-labelledby="feed-h" className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <h2 id="feed-h" className="text-[22px]">{current ? "Posts" : "From your communities"}</h2>
          {active >= SHOW_ACTIVE_FROM && <p className="text-[14px] text-whisper">{active} women posted this week</p>}
        </div>
        <div className="rounded-[24px] bg-accent-soft p-5">
          <p className="text-[13px] font-semibold text-accent">Question of the week · from the Careline team</p>
          <p className="text-[18px] font-medium mt-1 leading-snug">{qotw}</p>
          <button type="button" onClick={() => { const t = document.getElementById("post-body") as HTMLTextAreaElement | null; t?.scrollIntoView({ block: "center" }); t?.focus(); track("qotw_answer", { kind: current?.slug ?? "all" }); }}
            className="pb-link font-medium mt-2 min-h-11 inline-flex items-center">Share your answer</button>
        </div>
        {posts.length === 0 && <p className="pb-card p-6 text-whisper">No posts yet. Be the first to say hello.</p>}
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {posts.map((p) => (
              <motion.li key={p.id} layout={!reduce} initial={{ opacity: 0, y: reduce ? 0 : -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}>
                <PostCard post={p} showCommunity={!current} base={home} demo={demo} handle={handle}
                  onRemove={() => setPosts((ps) => ps.filter((x) => x.id !== p.id))} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>

      <section className="rounded-[20px] bg-accent-soft p-5 text-[15px]">
        <p className="font-semibold">House rules</p>
        <p className="mt-1">Be kind. Share experiences, not diagnoses. No links, phone numbers or names, so everyone stays anonymous. Report anything harmful: three reports hide a post. Community posts aren&apos;t medical advice. In an emergency call 112.</p>
      </section>

      <AnimatePresence>{creating && <CreateSheet demo={demo} onClose={() => setCreating(false)} onCreated={(s, c) => {
        setCreating(false);
        if (demo) { setList((l) => [c, ...l]); router.push(`${home}/${s}?new=${encodeURIComponent(c.name)}`); }
        else router.push(`${home}/${s}`);
      }} />}</AnimatePresence>
    </div>
  );
}

/* ---------------- composer ---------------- */

function Composer({ communities, handle, demo, onPosted }: { communities: Community[]; handle: string; demo: boolean; onPosted: (p: Post) => void }) {
  const [slug, setSlug] = useState(communities[0]?.slug ?? "");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const c = communities.find((x) => x.slug === slug) ?? communities[0];
  if (!c) return null;

  const submit = () => {
    const text = body.trim();
    if (text.length < 2) return setError("Write a little more first.");
    const why = blockedReason(text);
    if (why) return setError(why);
    setError(null);
    start(async () => {
      let id = `local-${Date.now()}`; let care = needsCare(text);
      if (!demo) {
        const r = await createPost(c.slug, text);
        if (!r.ok) return setError(r.error ?? "Couldn't post.");
        id = r.data?.[0]?.id ?? id; care = r.data?.[0]?.needs_care ?? care;
      }
      track("post_created");
      onPosted({ id, community_slug: c.slug, community_name: c.name, author_handle: handle, is_team: false, body: text, needs_care: care,
        created_at: new Date().toISOString(), metoo_count: 0, hug_count: 0, reply_count: 0, my_metoo: false, my_hug: false, is_mine: true });
      setBody("");
      if (!demo) router.refresh();
    });
  };

  return (
    <section aria-labelledby="compose-h" className="pb-card p-5 sm:p-6">
      <h2 id="compose-h" className="sr-only">Write a post</h2>
      <div className="flex items-center gap-2 text-[14px] text-whisper flex-wrap">
        <span>Posting as <span className="font-semibold text-ink">{handle}</span> in</span>
        {communities.length > 1 ? (
          <select value={c.slug} onChange={(e) => setSlug(e.target.value)} className="min-h-10 rounded-full border border-hairline bg-surface px-3 text-ink font-medium" aria-label="Community">
            {communities.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
          </select>
        ) : <span className="font-semibold text-ink">{c.name}</span>}
      </div>
      <label htmlFor="post-body" className="sr-only">Your post</label>
      <textarea id="post-body" value={body} onChange={(e) => setBody(e.target.value.slice(0, 1000))} rows={3}
        placeholder="Share what's on your mind, or ask what helped others…"
        className="mt-3 w-full rounded-[16px] border border-hairline bg-canvas p-4 text-[16px] resize-y focus:outline-none focus:border-accent" />
      {error && <p role="alert" className="text-urgent text-[14px] mt-2">{error}</p>}
      <div className="flex items-center justify-between mt-3 gap-3">
        <span className="text-[13px] text-whisper tabular-nums">{body.length}/1000</span>
        <button onClick={submit} disabled={pending || body.trim().length < 2} className="btn btn-primary"><Icon icon={SentIcon} size={18} />{pending ? "Posting…" : "Post anonymously"}</button>
      </div>
    </section>
  );
}

/* ---------------- post ---------------- */

function CareCard() {
  // Calm zone: no motion.
  return (
    <div role="note" className="mt-3 rounded-[16px] border border-urgent/30 bg-[#FDECEA] p-4 text-[15px]">
      <p className="font-semibold text-urgent">If this is you right now, please get help</p>
      <p className="mt-1">Soaking a pad every hour, fainting or severe pain: call <a href="tel:112" className="font-semibold underline">112</a> or go to the nearest emergency room. If you&apos;re thinking of harming yourself, call Tele-MANAS on <a href="tel:14416" className="font-semibold underline">14416</a> (free, 24/7).</p>
    </div>
  );
}

const REASONS = ["Unkind", "Spam", "Unsafe advice", "Shares personal details"];

function PostCard({ post, showCommunity, base, demo, handle, onRemove }: { post: Post; showCommunity: boolean; base: string; demo: boolean; handle: string; onRemove: () => void }) {
  const reduce = useReducedMotion();
  const [p, setP] = useState(post);
  const [open, setOpen] = useState(false);
  const [replies, setReplies] = useState<Reply[] | null>(null);
  const [reporting, setReporting] = useState(false);
  const [reported, setReported] = useState(false);

  const toggle = async (kind: "metoo" | "hug") => {
    const key = kind === "metoo" ? "my_metoo" : "my_hug"; const count = kind === "metoo" ? "metoo_count" : "hug_count";
    const on = !p[key];
    setP((x) => ({ ...x, [key]: on, [count]: x[count] + (on ? 1 : -1) }));
    if (on) track("reaction_given", { kind });
    if (!demo) await react(p.id, kind, on);
  };
  const showReplies = async () => {
    setOpen((o) => !o);
    if (replies === null) {
      if (demo) setReplies(demoReplies[p.id] ?? []);
      else { const r = await loadReplies(p.id); setReplies(r.data ?? []); }
    }
  };
  const report = async (reason: string) => {
    setReporting(false); setReported(true);
    track("content_reported", { kind: "post" });
    if (!demo) await reportContent("post", p.id, reason);
  };
  const remove = async () => {
    if (!confirm("Delete your post? This can't be undone.")) return;
    if (!demo) await deletePost(p.id);
    onRemove();
  };

  if (reported) return <div className="pb-card p-5 text-whisper text-[15px]">Thanks for reporting. We&apos;ve hidden this post for you, and three reports hide it for everyone.</div>;

  return (
    <article className="pb-card p-5 sm:p-6">
      <header className="flex items-center gap-2 text-[14px] flex-wrap">
        <span className={`grid place-items-center size-8 rounded-full font-semibold text-[13px] ${p.is_team ? "bg-accent text-white" : "bg-accent-soft text-accent"}`} aria-hidden="true">{p.author_handle.slice(0, 1)}</span>
        <span className="font-semibold">{p.author_handle}{p.is_mine ? " (you)" : ""}</span>
        {p.is_team && <span className="rounded-full bg-accent-soft text-accent px-2 py-0.5 text-[12px] font-semibold">Team</span>}
        {showCommunity && <Link href={`${base}/${p.community_slug}`} className="text-whisper hover:text-ink inline-flex items-center min-h-11 -my-3">· {p.community_name}</Link>}
        <span className="text-whisper ml-auto">{when(p.created_at)}</span>
      </header>
      <p className="mt-3 whitespace-pre-wrap text-[16px] leading-relaxed">{p.body}</p>
      {p.needs_care && <CareCard />}
      <div className="mt-4 flex items-center gap-1.5 flex-wrap">
        <Reaction on={p.my_metoo} count={p.metoo_count} label="Me too" onClick={() => toggle("metoo")} reduce={!!reduce}>
          <span className="flex -space-x-1"><MetricPebble metric="mood" size={16} /></span>
        </Reaction>
        <Reaction on={p.my_hug} count={p.hug_count} label="Hug" onClick={() => toggle("hug")} reduce={!!reduce}>
          <Icon icon={FavouriteIcon} size={16} />
        </Reaction>
        <button onClick={showReplies} aria-expanded={open} className="inline-flex items-center gap-1.5 min-h-10 px-3 rounded-full text-[14px] font-medium text-whisper hover:text-ink hover:bg-canvas transition-colors">
          <Icon icon={BubbleChatIcon} size={16} />{p.reply_count > 0 ? `${p.reply_count} ${p.reply_count === 1 ? "reply" : "replies"}` : "Reply"}
        </button>
        <span className="ml-auto flex">
          {p.is_mine ? (
            <button onClick={remove} className="grid place-items-center size-10 rounded-full text-whisper hover:text-urgent hover:bg-canvas" aria-label="Delete your post"><Icon icon={Delete02Icon} size={17} /></button>
          ) : !p.is_team && (
            <button onClick={() => setReporting((r) => !r)} aria-expanded={reporting} className="grid place-items-center size-10 rounded-full text-whisper hover:text-ink hover:bg-canvas" aria-label="Report this post"><Icon icon={Flag02Icon} size={17} /></button>
          )}
        </span>
      </div>
      {reporting && (
        <div className="mt-2 rounded-[16px] bg-canvas p-3">
          <p className="text-[14px] font-medium mb-2">What&apos;s wrong with this post?</p>
          <div className="flex gap-1.5 flex-wrap">{REASONS.map((r) => <button key={r} onClick={() => report(r)} className="min-h-10 px-3 rounded-full border border-hairline bg-surface text-[14px] hover:border-accent">{r}</button>)}</div>
        </div>
      )}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <Replies postId={p.id} replies={replies} setReplies={setReplies} demo={demo} handle={handle}
              onCount={(d) => setP((x) => ({ ...x, reply_count: x.reply_count + d }))} />
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}

function Reaction({ on, count, label, onClick, reduce, children }: { on: boolean; count: number; label: string; onClick: () => void; reduce: boolean; children: React.ReactNode }) {
  return (
    <motion.button onClick={onClick} aria-pressed={on} whileTap={reduce ? undefined : { scale: 0.9 }}
      className={`inline-flex items-center gap-1.5 min-h-10 px-3 rounded-full text-[14px] font-medium border transition-colors ${on ? "bg-accent-soft border-accent/30 text-accent" : "border-hairline text-ink hover:border-[#d6d0c9]"}`}>
      <motion.span key={String(on)} initial={on && !reduce ? { scale: 0.4, rotate: -20 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 14 }}>{children}</motion.span>
      {label}{count > 0 && <span className="tabular-nums">{count}</span>}
    </motion.button>
  );
}

function Replies({ postId, replies, setReplies, demo, handle, onCount }: {
  postId: string; replies: Reply[] | null; setReplies: (fn: (r: Reply[] | null) => Reply[] | null) => void; demo: boolean; handle: string; onCount: (d: number) => void;
}) {
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const send = () => {
    const text = body.trim();
    if (!text) return;
    const why = blockedReason(text); if (why) return setError(why);
    setError(null);
    start(async () => {
      let id = `local-${Date.now()}`; let care = needsCare(text);
      if (!demo) {
        const r = await createReply(postId, text);
        if (!r.ok) return setError(r.error ?? "Couldn't reply.");
        id = r.data?.[0]?.id ?? id; care = r.data?.[0]?.needs_care ?? care;
      }
      track("reply_created");
      setReplies((rs) => [...(rs ?? []), { id, author_handle: handle, is_team: false, body: text, needs_care: care, created_at: new Date().toISOString(), is_mine: true }]);
      onCount(1); setBody("");
    });
  };
  const remove = async (id: string) => {
    if (!demo) await deleteReply(id);
    setReplies((rs) => (rs ?? []).filter((r) => r.id !== id)); onCount(-1);
  };
  return (
    <div className="mt-4 border-t border-hairline pt-4 space-y-3">
      {replies === null && <p className="text-whisper text-[14px]">Loading replies…</p>}
      {replies?.map((r) => (
        <div key={r.id} className="rounded-[16px] bg-canvas p-3.5">
          <div className="flex items-center gap-2 text-[13px]">
            <span className="font-semibold">{r.author_handle}{r.is_mine ? " (you)" : ""}</span>
            <span className="text-whisper">{when(r.created_at)}</span>
            {r.is_mine && <button onClick={() => remove(r.id)} className="ml-auto text-whisper hover:text-urgent min-h-8 px-2" aria-label="Delete your reply"><Icon icon={Delete02Icon} size={15} /></button>}
          </div>
          <p className="mt-1 text-[15px] whitespace-pre-wrap">{r.body}</p>
          {r.needs_care && <CareCard />}
        </div>
      ))}
      <div className="flex gap-2 items-end">
        <label htmlFor={`reply-${postId}`} className="sr-only">Write a reply</label>
        <textarea id={`reply-${postId}`} value={body} onChange={(e) => setBody(e.target.value.slice(0, 500))} rows={1} placeholder="Write a kind reply…"
          className="flex-1 rounded-[16px] border border-hairline bg-surface px-4 py-2.5 text-[16px] resize-none focus:outline-none focus:border-accent" />
        <button onClick={send} disabled={pending || !body.trim()} className="btn btn-primary !min-h-11 !px-4" aria-label="Send reply"><Icon icon={SentIcon} size={18} /></button>
      </div>
      {error && <p role="alert" className="text-urgent text-[14px]">{error}</p>}
    </div>
  );
}

/* ---------------- start a community ---------------- */

function CreateSheet({ demo, onClose, onCreated }: { demo: boolean; onClose: () => void; onCreated: (slug: string, c: Community) => void }) {
  const ready = useInBrowser();
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [metric, setMetric] = useState<Metric>("mood");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  if (!ready) return null;

  const submit = () => {
    const n = name.trim(); const d = desc.trim();
    if (n.length < 3) return setError("Give it a name of at least 3 characters.");
    const why = blockedReason(`${n} ${d}`); if (why) return setError(why);
    start(async () => {
      let slug = n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (!demo) {
        const r = await createCommunity(n, d, metric);
        if (!r.ok || !r.data) return setError(r.error ?? "Couldn't create it.");
        slug = r.data;
      }
      track("community_created");
      onCreated(slug, { slug, name: n, description: d, emoji_metric: metric, is_official: false, member_count: 1, post_count: 0, joined: true, last_post_at: null });
    });
  };

  return createPortal(
    <motion.div className="fixed inset-0 z-[60] grid items-end sm:place-items-center bg-black/35" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="create-h" onClick={(e) => e.stopPropagation()}
        className="bg-surface w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} transition={{ type: "spring", stiffness: 320, damping: 30 }}>
        <div className="flex items-center gap-2"><Icon icon={UserGroupIcon} size={22} /><h2 id="create-h" className="text-[22px]">Start a community</h2></div>
        <p className="text-whisper text-[15px] mt-1">It goes live straight away if it follows the house rules.</p>
        <label className="block mt-4 text-[14px] font-medium" htmlFor="c-name">Name</label>
        <input id="c-name" value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} placeholder="e.g. Thyroid & periods" className="mt-1 w-full min-h-12 rounded-[14px] border border-hairline bg-canvas px-4 text-[16px] focus:outline-none focus:border-accent" autoFocus />
        <label className="block mt-3 text-[14px] font-medium" htmlFor="c-desc">What is it for? <span className="text-whisper font-normal">(optional)</span></label>
        <input id="c-desc" value={desc} onChange={(e) => setDesc(e.target.value.slice(0, 160))} placeholder="One line about who it's for" className="mt-1 w-full min-h-12 rounded-[14px] border border-hairline bg-canvas px-4 text-[16px] focus:outline-none focus:border-accent" />
        <p className="mt-3 text-[14px] font-medium">Pick its pebble</p>
        <div className="flex gap-2 mt-1" role="radiogroup" aria-label="Pebble">
          {METRICS.map((m) => (
            <button key={m} role="radio" aria-checked={metric === m} aria-label={m} onClick={() => setMetric(m)}
              className={`grid place-items-center size-14 rounded-[16px] border-2 transition-colors ${metric === m ? "border-accent bg-accent-soft" : "border-transparent bg-canvas"}`}>
              <MetricPebble metric={m} size={34} />
            </button>
          ))}
        </div>
        {error && <p role="alert" className="text-urgent text-[14px] mt-3">{error}</p>}
        <div className="flex gap-2 mt-5">
          <button onClick={onClose} className="btn btn-quiet flex-1">Cancel</button>
          <button onClick={submit} disabled={pending} className="btn btn-primary flex-[2]">{pending ? "Creating…" : "Create"}</button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
