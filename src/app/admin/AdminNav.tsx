"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/feedback", label: "Feedback" },
  { href: "/admin/doctors", label: "Gynaecologists" },
  { href: "/admin/hospitals", label: "Hospitals" },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="order-last w-full sm:order-none sm:w-auto overflow-x-auto">
      <ul className="flex gap-1">
        {LINKS.map((l) => {
          const on = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
          return (
            <li key={l.href}>
              <Link href={l.href} aria-current={on ? "page" : undefined}
                className={`inline-flex items-center min-h-11 px-4 rounded-full text-[15px] font-medium whitespace-nowrap transition-colors ${on ? "bg-surface border border-hairline shadow-[var(--pb-shadow-card)] text-ink" : "text-whisper hover:text-ink"}`}>
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
