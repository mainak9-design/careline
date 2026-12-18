"use client";
import { track } from "@/lib/analytics";

/** An outside link that records only that a shop link was opened (no product, no user details). */
export function OutLink({ href, className = "", label, children }: { href: string; className?: string; label?: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow" aria-label={label} className={className}
      onClick={() => track("shop_link_opened")}>
      {children}
    </a>
  );
}
