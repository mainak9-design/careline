import { useId } from "react";

export type MoonMood = "calm" | "glad" | "soft";

const INK = "#7a5a3a";

/**
 * Careline's companion: a small, soft moon. Its face follows how she feels:
 * calm (default), glad (a lighter day), soft (a hard day: tender, never cheerful).
 * Never shown on warning or consent screens.
 */
export function Moon({ size = 72, className = "", mood = "calm" }: { size?: number; className?: string; mood?: MoonMood }) {
  // A gradient id per moon: a moon hidden on phones must not take its gradient with it.
  const g = `moon-g-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={g} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#fff8ec" />
          <stop offset="60%" stopColor="#f1dcc0" />
          <stop offset="100%" stopColor="#d9b98f" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="40" fill={`url(#${g})`} />
      <circle cx="36" cy="40" r="6" fill="#e2c49c" opacity=".7" />
      <circle cx="62" cy="62" r="8" fill="#e2c49c" opacity=".55" />
      <circle cx="64" cy="34" r="3.5" fill="#e2c49c" opacity=".6" />
      {mood === "soft" ? (
        <>
          {/* tender: eyes gently closed, brows lifted, a small soft mouth */}
          <path d="M37 50 Q41 47 45 49" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" opacity=".7" />
          <path d="M55 49 Q59 47 63 50" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" opacity=".7" />
          <path d="M38 57 Q42 59.5 46 57" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M54 57 Q58 59.5 62 57" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M46 67 Q50 68.5 54 67" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <ellipse cx="34" cy="64" rx="5.5" ry="3.2" fill="#f0a6a0" opacity=".6" />
          <ellipse cx="66" cy="64" rx="5.5" ry="3.2" fill="#f0a6a0" opacity=".6" />
        </>
      ) : (
        <>
          <g className="moon-blink">
            <path d="M38 56 Q42 60 46 56" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M54 56 Q58 60 62 56" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </g>
          {mood === "glad"
            ? <path d="M43 65 Q50 73 57 65" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
            : <path d="M45 66 Q50 70 55 66" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />}
          <ellipse cx="34" cy="64" rx="5" ry="3" fill="#f0a6a0" opacity={mood === "glad" ? 0.6 : 0.45} />
          <ellipse cx="66" cy="64" rx="5" ry="3" fill="#f0a6a0" opacity={mood === "glad" ? 0.6 : 0.45} />
        </>
      )}
    </svg>
  );
}
