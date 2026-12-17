"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

export function NavLinks({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  const active = links.filter((l) => path === l.href || path.startsWith(l.href + "/")).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <nav aria-label="Main" className="fixed sm:static bottom-0 inset-x-0 z-30 sm:z-auto bg-surface/95 sm:bg-transparent border-t sm:border-0 border-hairline backdrop-blur-md sm:backdrop-blur-none pb-[env(safe-area-inset-bottom)]">
      <ul className="flex justify-around sm:justify-center gap-1 px-2 sm:px-0 py-1.5 sm:py-0">
        {links.map((l) => {
          const on = l.href === active;
          return (
            <li key={l.href} className="relative">
              <Link href={l.href} aria-current={on ? "page" : undefined}
                className={`relative z-10 inline-flex items-center min-h-11 px-4 rounded-full text-[15px] font-medium transition-colors ${on ? "text-ink" : "text-whisper hover:text-ink"}`}>
                {on && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-surface sm:shadow-[var(--pb-shadow-card)] border border-hairline" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
