import { useId } from "react";

/**
 * The Careline mark: one glossy plum pebble shaped like a C, with four day-pebbles
 * (pain, flow, mood, energy) stepping out of it and growing as they go.
 * Small daily check-ins becoming a line of care that reaches your doctor.
 */
export const MARK_C =
  "M48 14 C42 8 34 6 27 8 C14 11 6 22 6 34 C6 47 16 58 30 58 C37 58 43 56 48 51 C51 48 50 44 46 43 C42 42 40 45 36 46 C33 47 30 47 27 46 C21 44 18 39 18 33 C18 26 22 21 28 19 C32 18 36 19 39 21 C42 23 45 24 48 22 C51 20 51 17 48 14Z";
export const MARK_DAYS: { x: number; y: number; r: number; fill: string; rot: number }[] = [
  { x: 33, y: 33, r: 3.3, fill: "#B65A3C", rot: 0 },
  { x: 41.5, y: 31, r: 3.7, fill: "#9B2D3F", rot: 15 },
  { x: 50.5, y: 28.5, r: 4.1, fill: "#2F4E8C", rot: 30 },
  { x: 59, y: 25, r: 4.5, fill: "#3F5E55", rot: 45 },
];
export const stonePath = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy} C${cx - r} ${cy - r * 1.08} ${cx + r * 0.92} ${cy - r * 1.04} ${cx + r} ${cy - r * 0.06} C${cx + r * 1.04} ${cy + r * 1.02} ${cx - r * 0.86} ${cy + r * 1.08} ${cx - r} ${cy}Z`;

export function LogoMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  const g = `lm-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true"
      style={{ filter: "drop-shadow(0 3px 4px rgba(28,27,26,.22))", overflow: "visible" }}>
      <defs>
        <radialGradient id={g} cx="34%" cy="28%" r="85%">
          <stop offset="0" stopColor="#fff" stopOpacity=".5" />
          <stop offset=".42" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".4" />
        </radialGradient>
      </defs>
      <path d={MARK_C} fill="#7A2E5C" />
      <path d={MARK_C} fill={`url(#${g})`} />
      <ellipse cx="17" cy="20" rx="6" ry="2.6" fill="#fff" opacity=".42" transform="rotate(-48 17 20)" />
      {MARK_DAYS.map((d) => {
        const p = stonePath(d.x, d.y, d.r);
        return (
          <g key={d.fill} transform={`rotate(${d.rot} ${d.x} ${d.y})`}>
            <path d={p} fill={d.fill} /><path d={p} fill={`url(#${g})`} />
            <ellipse cx={d.x - d.r * 0.32} cy={d.y - d.r * 0.42} rx={d.r * 0.42} ry={d.r * 0.19} fill="#fff" opacity=".42" />
          </g>
        );
      })}
    </svg>
  );
}
