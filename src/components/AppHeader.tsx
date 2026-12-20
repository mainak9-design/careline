import Link from "next/link";
import { Logout01Icon } from "@hugeicons/core-free-icons";
import { Wordmark } from "./Brand";
import { FeedbackButton } from "./Feedback";
import { Icon } from "./Icon";
import { NavLinks, TabBar, type NavLink } from "./NavLinks";

export function AppHeader({ role, name, base = "", demo = false }: { role: "patient" | "doctor"; name: string; base?: string; demo?: boolean }) {
  const links: NavLink[] = role === "patient"
    ? [{ href: "/patient", label: "Home", short: "Home", icon: "home" }, { href: "/patient/timeline", label: "Timeline", short: "Timeline", icon: "timeline" }, { href: "/patient/community", label: "Community", short: "Community", icon: "community" }, { href: "/patient/learn", label: "Learn", short: "Learn", icon: "learn" }, { href: "/patient/settings", label: "Sharing & data", short: "Sharing", icon: "sharing" }]
    : [{ href: "/doctor", label: "Follow-ups", short: "Follow-ups", icon: "followups" }, { href: "/doctor/new", label: "New plan", short: "New plan", icon: "new" }];
  if (base) links.forEach((l) => { l.href = base + l.href; });
  return (
    <>
    <header className="sticky top-0 z-30 bg-canvas/85 backdrop-blur-md border-b border-hairline/70 pt-[env(safe-area-inset-top)]">
      <div className="mx-auto max-w-5xl px-5 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
        <Wordmark href={`${base}${role === "patient" ? "/patient" : "/doctor"}`} />
        <NavLinks links={links} />
        <div className="flex items-center gap-3">
          <span className="hidden md:inline text-[15px] text-whisper">{role === "doctor" ? `Dr ${name.replace(/^Dr\.?\s*/i, "")}` : name}</span>
          <FeedbackButton role={role} demo={demo} />
          {demo ? (
            <Link href="/demo" target="_top" className="inline-flex items-center min-h-11 rounded-full bg-accent-soft text-accent px-4 text-[13px] font-semibold">Demo</Link>
          ) : (
            <form action="/auth/signout" method="post">
              <button className="btn btn-quiet !min-h-11 !px-4 text-[15px]" aria-label="Sign out">
                <Icon icon={Logout01Icon} size={18} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </header>
    <TabBar links={links} />
    </>
  );
}
