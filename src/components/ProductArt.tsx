import { useId } from "react";
import type { ProductArtKind } from "@/lib/shop";

/**
 * Shop products drawn as pebbles: the same glossy light, soft shadow and colours as the metric stones.
 * Decorative (aria-hidden): the card's text names the product.
 */
export function ProductArt({ kind, size = 120, className = "" }: { kind: ProductArtKind; size?: number; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9-]/g, "");
  const g = `pa-${id}`;
  const shine = (d: string) => <path d={d} fill={`url(#${g})`} />;
  const hi = (cx: number, cy: number, rx: number, ry: number, r = -20) =>
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="white" opacity=".38" transform={`rotate(${r} ${cx} ${cy})`} />;

  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true"
      style={{ filter: "drop-shadow(0 12px 12px rgba(28,27,26,.22))", overflow: "visible" }}>
      <defs>
        <radialGradient id={g} cx="34%" cy="26%" r="85%">
          <stop offset="0%" stopColor="white" stopOpacity=".55" />
          <stop offset="40%" stopColor="white" stopOpacity="0" />
          <stop offset="100%" stopColor="black" stopOpacity=".4" />
        </radialGradient>
      </defs>

      {kind === "patch" && (() => {
        const d = "M28 46 C28 36 36 32 46 32 L80 34 C90 35 94 42 93 52 L91 80 C90 89 84 93 74 92 L40 90 C31 89 26 83 27 74Z";
        return (
          <g transform="rotate(-8 60 62)">
            <path d={d} fill="#EBC6A4" />{shine(d)}
            <path d="M40 46 L79 47 C83 47 84 50 84 54 L83 76 C83 80 80 82 76 82 L42 80 C38 80 36 77 36 74 L37 50 C37 47 38 46 40 46Z" fill="var(--pb-pain)" opacity=".9" />
            {[[48, 58], [60, 58], [72, 58], [54, 69], [66, 69]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.4" fill="#fff" opacity=".45" />)}
            {hi(44, 38, 12, 4)}
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${48 + i * 12} 24 q-4 -6 0 -12 q4 -6 0 -12`} stroke="var(--pb-pain)" strokeWidth="3.2" fill="none" strokeLinecap="round" opacity={0.55 + i * 0.1} />
            ))}
          </g>
        );
      })()}

      {kind === "bag" && (() => {
        const body = "M30 44 C30 36 36 32 44 32 L76 32 C84 32 90 36 90 44 L92 92 C92 102 85 106 76 106 L44 106 C35 106 28 102 28 92Z";
        return (
          <g transform="rotate(-6 60 70)">
            <rect x="50" y="14" width="20" height="22" rx="5" fill="var(--pb-pain)" />
            <rect x="47" y="8" width="26" height="10" rx="4" fill="#3b2a24" />
            <path d={body} fill="var(--pb-pain)" />{shine(body)}
            {[52, 62, 72, 82, 92].map((y) => <path key={y} d={`M38 ${y} H82`} stroke="#000" strokeOpacity=".12" strokeWidth="2.4" strokeLinecap="round" />)}
            {hi(44, 46, 10, 5)}
          </g>
        );
      })()}

      {kind === "belt" && (() => {
        const band = "M8 60 C8 52 14 48 22 48 L98 48 C106 48 112 52 112 60 C112 68 106 72 98 72 L22 72 C14 72 8 68 8 60Z";
        const ctrl = "M44 48 C44 38 52 34 62 34 C72 34 78 40 78 50 C78 62 72 70 61 70 C50 70 44 60 44 48Z";
        return (
          <g transform="rotate(-6 60 60)">
            <path d={band} fill="var(--pb-energy)" />{shine(band)}
            {[18, 30, 90, 102].map((x) => <circle key={x} cx={x} cy="60" r="2" fill="#fff" opacity=".35" />)}
            <path d={ctrl} fill="var(--pb-accent)" />{shine(ctrl)}
            <circle cx="61" cy="52" r="6" fill="#fff" opacity=".85" />
            <path d="M61 47 v5" stroke="var(--pb-accent)" strokeWidth="2.2" strokeLinecap="round" />
            {hi(52, 42, 7, 3)}
            <path d="M74 66 C84 84 70 98 90 108" stroke="#3b2a24" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          </g>
        );
      })()}

      {kind === "tens" && (() => {
        const dev = "M40 34 C40 22 50 16 62 16 C74 16 82 24 82 36 C82 50 74 58 61 58 C48 58 40 48 40 34Z";
        const pad = (cx: number, cy: number) => `M${cx - 15} ${cy} C${cx - 15} ${cy - 14} ${cx + 13} ${cy - 15} ${cx + 15} ${cy - 1} C${cx + 16} ${cy + 14} ${cx - 12} ${cy + 15} ${cx - 15} ${cy}Z`;
        return (
          <g>
            <path d="M52 56 C44 72 34 74 30 86" stroke="#3b2a24" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M70 56 C78 72 88 74 90 86" stroke="#3b2a24" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d={pad(30, 94)} fill="#E7E1F0" />{shine(pad(30, 94))}
            <path d={pad(90, 94)} fill="#E7E1F0" />{shine(pad(90, 94))}
            <path d={dev} fill="var(--pb-mood)" />{shine(dev)}
            <path d="M52 37 h5 l3 -8 l4 14 l3 -6 h5" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
            {hi(52, 25, 9, 3.5)}
          </g>
        );
      })()}

      {kind === "cup" && (() => {
        const cup = "M30 22 C30 18 34 16 38 16 L82 16 C86 16 90 18 90 22 C90 52 80 78 64 84 C62 85 58 85 56 84 C40 78 30 52 30 22Z";
        return (
          <g transform="rotate(10 60 60)">
            <path d={cup} fill="var(--pb-flow)" opacity=".92" />{shine(cup)}
            <ellipse cx="60" cy="20" rx="27" ry="5" fill="#000" opacity=".18" />
            <rect x="56" y="83" width="8" height="22" rx="4" fill="var(--pb-flow)" />
            <rect x="56" y="83" width="8" height="22" rx="4" fill={`url(#${g})`} />
            {[30, 38, 46].map((y) => <path key={y} d={`M${42 + (y - 30) / 3} ${y} H${78 - (y - 30) / 3}`} stroke="#fff" strokeOpacity=".22" strokeWidth="1.6" />)}
            {hi(44, 34, 5, 13, 10)}
          </g>
        );
      })()}

      {kind === "pants" && (() => {
        const p = "M16 34 C16 28 20 26 26 26 L94 26 C100 26 104 28 104 34 L100 52 C98 60 90 64 82 66 C74 68 68 76 66 88 C65 92 62 94 60 94 C58 94 55 92 54 88 C52 76 46 68 38 66 C30 64 22 60 20 52Z";
        return (
          <g transform="rotate(-5 60 60)">
            <path d={p} fill="var(--pb-accent)" />{shine(p)}
            <path d="M18 34 H102" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
            <path d="M50 66 C54 74 56 80 57 86 L63 86 C64 80 66 74 70 66 C64 64 56 64 50 66Z" fill="var(--pb-flow)" opacity=".75" />
            {hi(36, 38, 12, 4)}
          </g>
        );
      })()}
    </svg>
  );
}
