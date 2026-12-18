import { useId } from "react";

/**
 * Small women built from pebbles: the same stones, light and shadow as the metric pebbles,
 * with the moon's quiet face. Decorative only (aria-hidden).
 */
const SKIN = ["#C68B63", "#8F5B3D", "#E0AD88", "#A8704C"] as const;
const DRESS = { pain: "var(--pb-pain)", flow: "var(--pb-flow)", mood: "var(--pb-mood)", energy: "var(--pb-energy)", plum: "var(--pb-accent)" } as const;
const INK = "#5a3a2a";

export type WomanPose = "wave" | "hold" | "rest";
export type WomanHair = "bun" | "long" | "short";

function Stone({ d, fill, g, highlight }: { d: string; fill: string; g: string; highlight?: [number, number, number, number] }) {
  return (
    <>
      <path d={d} fill={fill} />
      <path d={d} fill={`url(#${g})`} />
      {highlight && <ellipse cx={highlight[0]} cy={highlight[1]} rx={highlight[2]} ry={highlight[3]} fill="white" opacity=".32" transform={`rotate(-20 ${highlight[0]} ${highlight[1]})`} />}
    </>
  );
}

const pebbleAt = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy} C${cx - rx} ${cy - ry * 1.1} ${cx + rx * 0.9} ${cy - ry * 1.05} ${cx + rx} ${cy - ry * 0.1} C${cx + rx * 1.05} ${cy + ry} ${cx - rx * 0.8} ${cy + ry * 1.1} ${cx - rx} ${cy}Z`;

export function PebbleWoman({
  size = 72, pose = "rest", hair = "bun", tone = 0, dress = "plum", hold = "mood", className = "",
}: {
  size?: number; pose?: WomanPose; hair?: WomanHair; tone?: number;
  dress?: keyof typeof DRESS; hold?: keyof typeof DRESS; className?: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9-]/g, "");
  const g = `pw-${id}`;
  const skin = SKIN[tone % SKIN.length];
  const hairC = "#2B1D19";
  const body = "M50 54 C66 54 74 68 79 90 C83 107 72 115 50 115 C28 115 17 107 21 90 C26 68 34 54 50 54Z";

  return (
    <svg viewBox="0 0 100 120" width={size} height={size * 1.2} className={className} aria-hidden="true"
      style={{ filter: "drop-shadow(0 8px 9px rgba(28,27,26,.22))", overflow: "visible" }}>
      <defs>
        <radialGradient id={g} cx="35%" cy="25%" r="85%">
          <stop offset="0%" stopColor="white" stopOpacity=".5" />
          <stop offset="40%" stopColor="white" stopOpacity="0" />
          <stop offset="100%" stopColor="black" stopOpacity=".38" />
        </radialGradient>
      </defs>

      {/* hair behind the head */}
      {hair === "bun" && <Stone d={pebbleAt(50, 13, 10, 8)} fill={hairC} g={g} />}
      {hair === "long" && <Stone d="M28 38 C26 18 40 12 50 12 C62 12 75 18 72 40 C72 56 76 66 68 70 L32 70 C24 66 28 56 28 38Z" fill={hairC} g={g} />}

      {/* body: a pebble dress */}
      <Stone d={body} fill={DRESS[dress]} g={g} highlight={[38, 74, 8, 4]} />

      {/* arms and hands */}
      {pose === "wave" && (
        <>
          <Stone d={pebbleAt(26, 92, 6, 6)} fill={skin} g={g} />
          <path d="M70 72 Q80 64 82 52" stroke={DRESS[dress]} strokeWidth="9" strokeLinecap="round" fill="none" />
          <Stone d={pebbleAt(83, 46, 6.5, 7)} fill={skin} g={g} />
        </>
      )}
      {pose === "rest" && (
        <>
          <Stone d={pebbleAt(25, 94, 6, 6)} fill={skin} g={g} />
          <Stone d={pebbleAt(75, 94, 6, 6)} fill={skin} g={g} />
        </>
      )}
      {pose === "hold" && (
        <>
          <Stone d={pebbleAt(50, 84, 11, 9)} fill={DRESS[hold]} g={g} highlight={[45, 80, 4, 2]} />
          <Stone d={pebbleAt(39, 88, 5.5, 5.5)} fill={skin} g={g} />
          <Stone d={pebbleAt(61, 88, 5.5, 5.5)} fill={skin} g={g} />
        </>
      )}

      {/* neck */}
      <path d="M44 50 L56 50 L55 60 Q50 63 45 60Z" fill={skin} />
      <path d="M44 50 L56 50 L55 60 Q50 63 45 60Z" fill="black" opacity=".12" />
      {/* head */}
      <Stone d="M50 19 C62 19 68 28 68 38 C68 50 60 56 50 56 C39 56 32 49 32 38 C32 27 39 19 50 19Z" fill={skin} g={g} highlight={[42, 28, 6, 3]} />
      {/* fringe */}
      {hair === "short"
        ? <path d="M31 38 C30 22 42 16 52 17 C64 18 71 26 69 38 C64 30 56 26 50 27 C42 27 36 31 31 38Z" fill={hairC} />
        : <path d="M32 36 C32 23 42 17 51 18 C62 18 69 25 68 36 C62 28 55 25 49 26 C42 27 36 30 32 36Z" fill={hairC} />}

      {/* the moon's face: closed eyes, small smile, blush */}
      <path d="M40 41 Q43 44 46 41" stroke={INK} strokeWidth="1.9" fill="none" strokeLinecap="round" />
      <path d="M54 41 Q57 44 60 41" stroke={INK} strokeWidth="1.9" fill="none" strokeLinecap="round" />
      <path d="M46.5 48 Q50 51 53.5 48" stroke={INK} strokeWidth="1.9" fill="none" strokeLinecap="round" />
      <ellipse cx="38.5" cy="47" rx="3.6" ry="2.2" fill="#f0a6a0" opacity=".55" />
      <ellipse cx="61.5" cy="47" rx="3.6" ry="2.2" fill="#f0a6a0" opacity=".55" />
    </svg>
  );
}

/** Three women side by side: the community. */
export function PebbleCircle({ size = 52, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-end ${className}`} aria-hidden="true">
      <PebbleWoman size={size * 0.9} pose="rest" hair="long" tone={1} dress="mood" />
      <span className="-mx-[10%] relative z-10"><PebbleWoman size={size} pose="wave" hair="bun" tone={0} dress="plum" /></span>
      <PebbleWoman size={size * 0.9} pose="rest" hair="short" tone={2} dress="energy" />
    </span>
  );
}
