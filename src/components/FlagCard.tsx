import { Alert02Icon, Call02Icon } from "@hugeicons/core-free-icons";
import type { Flag } from "@/lib/cycle";
import { shortDate } from "@/lib/dates";
import { Icon } from "./Icon";

/** Warning signs are a calm zone: no animation, plain words, clear actions. */
export function FlagCard({ flag, showDate = true }: { flag: Flag; showDate?: boolean }) {
  const tone = flag.level === "urgent"
    ? "bg-urgent-soft border-urgent/30"
    : flag.level === "soon" ? "bg-soon-soft border-soon/25" : "bg-surface border-hairline";
  return (
    <div role={flag.level === "urgent" ? "alert" : undefined} className={`rounded-[20px] border p-5 flex gap-4 ${tone}`}>
      <span className={flag.level === "urgent" ? "text-urgent" : flag.level === "soon" ? "text-soon" : "text-whisper"}>
        <Icon icon={Alert02Icon} size={24} />
      </span>
      <div className="min-w-0">
        <p className="font-semibold">{flag.title}{showDate && <span className="font-normal text-whisper"> · {shortDate(flag.date)}</span>}</p>
        <p className="mt-1">{flag.action}</p>
        {flag.level === "urgent" && (
          <a href="tel:112" className="btn btn-danger mt-4"><Icon icon={Call02Icon} size={18} />Call 112</a>
        )}
      </div>
    </div>
  );
}
