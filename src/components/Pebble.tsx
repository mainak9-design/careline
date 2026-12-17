import type { Metric } from "@/lib/types";
import { Activity01Icon, DropletIcon, Happy01Icon, FlashIcon } from "@hugeicons/core-free-icons";
import { Icon } from "./Icon";

export const METRIC_META: Record<Metric, { label: string; colour: string; icon: typeof DropletIcon; low: string; high: string }> = {
  pain:   { label: "Pain",   colour: "var(--pb-pain)",   icon: Activity01Icon, low: "None",      high: "Worst" },
  flow:   { label: "Flow",   colour: "var(--pb-flow)",   icon: DropletIcon,    low: "None",      high: "Very heavy" },
  mood:   { label: "Mood",   colour: "var(--pb-mood)",   icon: Happy01Icon,    low: "Very low",  high: "Great" },
  energy: { label: "Energy", colour: "var(--pb-energy)", icon: FlashIcon,      low: "Drained",   high: "Full" },
};

// Four slightly different stone outlines so a set never looks cloned.
const SHAPES = [
  "M22 18 C40 4 72 6 86 26 C98 44 92 74 72 88 C52 100 22 94 10 72 C0 52 6 30 22 18Z",
  "M28 12 C50 2 80 12 90 34 C100 56 86 84 62 92 C38 100 12 88 6 64 C0 42 8 22 28 12Z",
  "M18 26 C30 8 64 2 82 18 C100 34 96 66 80 84 C62 100 30 98 14 80 C-2 62 6 42 18 26Z",
  "M24 14 C44 0 76 8 88 30 C98 50 94 78 70 90 C48 100 18 92 8 70 C-2 50 4 28 24 14Z",
];

export function PebbleShape({
  colour, size = 56, variant = 0, rotate = -8, iconNode,
}: { colour: string; size?: number; variant?: number; rotate?: number; iconNode?: React.ReactNode }) {
  const d = SHAPES[variant % SHAPES.length];
  const gid = `pg-${variant}-${size}`;
  return (
    <span
      className="relative inline-grid place-items-center shrink-0"
      style={{ width: size, height: size, transform: `rotate(${rotate}deg)`, filter: "drop-shadow(0 10px 12px rgba(28,27,26,.26))" }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" width={size} height={size} className="absolute inset-0">
        <defs>
          <radialGradient id={gid} cx="35%" cy="28%" r="80%">
            <stop offset="0%" stopColor="white" stopOpacity=".55" />
            <stop offset="38%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="black" stopOpacity=".45" />
          </radialGradient>
        </defs>
        <path d={d} fill={colour} />
        <path d={d} fill={`url(#${gid})`} />
        <ellipse cx="38" cy="28" rx="15" ry="6.5" fill="white" opacity=".38" transform="rotate(-20 38 28)" />
      </svg>
      {iconNode && <span className="relative text-white/90" style={{ transform: `rotate(${-rotate}deg)` }}>{iconNode}</span>}
    </span>
  );
}

const ROT = { pain: -10, flow: 6, mood: -4, energy: 9 } as const;
const VAR = { pain: 0, flow: 1, mood: 2, energy: 3 } as const;

export function MetricPebble({ metric, size = 56 }: { metric: Metric; size?: number }) {
  const m = METRIC_META[metric];
  return (
    <PebbleShape colour={m.colour} size={size} variant={VAR[metric]} rotate={ROT[metric]}
      iconNode={<Icon icon={m.icon} size={Math.round(size * 0.42)} strokeWidth={2} />} />
  );
}
