"use client";
import posthog from "posthog-js";

/**
 * Product analytics (PostHog). Events carry ONLY an anonymous id, role and timestamps:
 * never symptom names, severities, notes, signs or period dates.
 */
export type AnalyticsEvent =
  | "signed_in" | "role_selected" | "plan_created" | "invite_shared"
  | "invite_accepted" | "sharing_turned_on" | "sharing_paused" | "sharing_stopped"
  | "log_saved" | "period_saved" | "timeline_viewed" | "estimate_viewed"
  | "summary_opened" | "summary_reviewed" | "data_deleted"
  | "quest_step_done" | "milestone_earned" | "intro_completed" | "intro_skipped" | "app_installed"
  | "short_started" | "short_completed" | "short_closed" | "video_played" | "insight_seen" | "pattern_seen"
  | "community_joined" | "community_created" | "post_created" | "reply_created" | "reaction_given" | "content_reported"
  | "reminder_on" | "reminder_off" | "reminder_calendar" | "qotw_answer" | "pdf_downloaded"
  | "shop_viewed" | "shop_link_opened" | "seller_enquiry_sent"
  | "report_scanned" | "report_saved" | "report_deleted" | "voice_used"
  | "feedback_sent" | "friend_invited";

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
let started = false;

export function startAnalytics() {
  if (started || !KEY || typeof window === "undefined") return;
  posthog.init(KEY, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    capture_pageview: true,
    autocapture: false,          // no automatic click/text capture on a health app
    disable_session_recording: true,
    mask_all_text: true,
    person_profiles: "identified_only",
    // Never send invite codes or record ids in page addresses.
    before_send: (e) => {
      if (!e) return e;
      for (const k of ["$current_url", "$pathname", "$referrer"]) {
        const v = e.properties?.[k];
        if (typeof v === "string") e.properties[k] = scrubPath(v);
      }
      return e;
    },
  });
  // Clicks in the public demo are tagged, so they can be filtered out of real numbers.
  if (window.location.pathname.startsWith("/demo")) posthog.register({ demo: true });
  started = true;
}

export function scrubPath(url: string) {
  return url
    .replace(/\/join\/[A-Za-z0-9]+/g, "/join/[code]")
    .replace(/\/plans\/[0-9a-zA-Z-]{6,}/g, "/plans/[id]")
    .replace(/([?&])(code|next)=[^&]*/g, "$1$2=[x]");
}

export function identify(userId: string, role: string) {
  if (!started) return;
  posthog.identify(userId, { role });
}

export function track(event: AnalyticsEvent, props: { role?: "patient" | "doctor"; count?: number; short?: string; video?: string; slot?: string; kind?: string } = {}) {
  // Google Analytics gets the same named event and anonymous props (only when NEXT_PUBLIC_GA_ID is set).
  const gtag = typeof window !== "undefined" ? (window as { gtag?: (...a: unknown[]) => void }).gtag : undefined;
  if (gtag && !window.location.pathname.startsWith("/admin")) gtag("event", event, props);
  if (!started) return;
  posthog.capture(event, props);
}

export function resetAnalytics() {
  if (started) posthog.reset();
}
