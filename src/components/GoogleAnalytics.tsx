"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { scrubPath } from "@/lib/analytics";

/**
 * Google Analytics 4, only when NEXT_PUBLIC_GA_ID is set. Same rules as PostHog:
 * page views and named events only, invite codes and record ids scrubbed from addresses,
 * no user id, no ad signals, and nothing from the admin console.
 */
const RAW_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
const GA_ID = /^G-[A-Z0-9]{4,20}$/.test(RAW_ID) ? RAW_ID : undefined; // only a real GA4 id reaches the inline script

type Gtag = (...args: unknown[]) => void;
declare global { interface Window { dataLayer?: unknown[]; gtag?: Gtag; __gaLast?: string } }

export function GoogleAnalytics() {
  const path = usePathname();
  const skip = !GA_ID || path.startsWith("/admin");

  useEffect(() => {
    if (skip || !window.gtag || window.__gaLast === path) return;
    window.__gaLast = path;
    const clean = scrubPath(window.location.origin + path);
    window.gtag("event", "page_view", { page_location: clean, page_path: scrubPath(path), page_title: "Careline" });
  }, [path, skip]);

  if (!GA_ID) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        window.gtag = function(){ dataLayer.push(arguments); };
        gtag('js', new Date());
        gtag('config', '${GA_ID}', { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
        window.__gaLast = location.pathname;
        if (!location.pathname.startsWith('/admin')) gtag('event', 'page_view', { page_location: location.origin + location.pathname.replace(/\\/join\\/[A-Za-z0-9]+/g, '/join/[code]').replace(/\\/plans\\/[0-9a-zA-Z-]{6,}/g, '/plans/[id]'), page_title: 'Careline' });
      `}</Script>
    </>
  );
}
