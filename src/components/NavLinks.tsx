"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { Add01Icon, Book02Icon, ChartLineData01Icon, Home01Icon, MessageMultiple01Icon, Shield01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Icon } from "./Icon";

const ICONS = { home: Home01Icon, timeline: ChartLineData01Icon, sharing: Shield01Icon, followups: UserGroupIcon, new: Add01Icon, community: MessageMultiple01Icon, learn: Book02Icon };
export type NavLink = { href: string; label: string; short: string; icon: keyof typeof ICONS };

function useActive(links: NavLink[]) {
  const path = usePathname();
  return links.filter((l) => path === l.href || path.startsWith(l.href + "/")).sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

/** Desktop: pill tabs in the header. */
export function NavLinks({ links }: { links: NavLink[] }) {
  const active = useActive(links);
  return (
    <nav aria-label="Main" className="hidden sm:block">
      <ul className="flex gap-1">
        {links.map((l) => {
          const on = l.href === active;
          return (
            <li key={l.href} className="relative">
              <Link href={l.href} aria-current={on ? "page" : undefined}
                className={`relative z-10 inline-flex items-center min-h-11 px-4 rounded-full text-[15px] font-medium transition-colors ${on ? "text-ink" : "text-whisper hover:text-ink"}`}>
                {on && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-surface shadow-[var(--pb-shadow-card)] border border-hairline" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Phone: an app-style bottom tab bar, outside the header so nothing can trap it. */
export function TabBar({ links }: { links: NavLink[] }) {
  const active = useActive(links);
  const reduce = useReducedMotion();
  return (
    <nav aria-label="Main" className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/90 backdrop-blur-xl border-t border-hairline pb-[env(safe-area-inset-bottom)]">
      <ul className="flex justify-around px-2 pt-1.5 pb-1">
        {links.map((l) => {
          const on = l.href === active;
          return (
            <li key={l.href} className="flex-1">
              <Link href={l.href} aria-current={on ? "page" : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-14 rounded-2xl text-[12px] font-medium transition-colors ${on ? "text-accent" : "text-whisper"}`}>
                {on && <motion.span layoutId="tab-pill" className="absolute inset-x-3 inset-y-0.5 -z-10 rounded-2xl bg-accent-soft" transition={{ type: "spring", stiffness: 420, damping: 30 }} />}
                <motion.span animate={on && !reduce ? { y: [0, -4, 0], scale: [1, 1.15, 1] } : undefined} transition={{ duration: 0.45 }}>
                  <Icon icon={ICONS[l.icon]} size={24} strokeWidth={on ? 2 : 1.6} />
                </motion.span>
                {l.short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
