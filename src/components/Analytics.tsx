"use client";
import { useEffect } from "react";
import { identify, startAnalytics, track, type AnalyticsEvent } from "@/lib/analytics";

export function AnalyticsBoot({ userId, role }: { userId?: string; role?: string }) {
  useEffect(() => {
    startAnalytics();
    if (userId && role) identify(userId, role);
  }, [userId, role]);
  return null;
}

/** Fire one event when a page is seen (e.g. timeline_viewed). */
export function TrackOnView({ event, role }: { event: AnalyticsEvent; role?: "patient" | "doctor" }) {
  useEffect(() => { startAnalytics(); track(event, { role }); }, [event, role]);
  return null;
}
