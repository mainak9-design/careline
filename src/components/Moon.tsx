/** Careline's companion: a small, soft moon. Never shown on warning or consent screens. */
export function Moon({ size = 72, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <radialGradient id="moon-g" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#fff8ec" />
          <stop offset="60%" stopColor="#f1dcc0" />
          <stop offset="100%" stopColor="#d9b98f" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="40" fill="url(#moon-g)" />
      <circle cx="36" cy="40" r="6" fill="#e2c49c" opacity=".7" />
      <circle cx="62" cy="62" r="8" fill="#e2c49c" opacity=".55" />
      <circle cx="64" cy="34" r="3.5" fill="#e2c49c" opacity=".6" />
      {/* a calm face */}
      <path d="M38 56 Q42 60 46 56" stroke="#7a5a3a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M54 56 Q58 60 62 56" stroke="#7a5a3a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M45 66 Q50 70 55 66" stroke="#7a5a3a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <ellipse cx="34" cy="64" rx="5" ry="3" fill="#f0a6a0" opacity=".45" />
      <ellipse cx="66" cy="64" rx="5" ry="3" fill="#f0a6a0" opacity=".45" />
    </svg>
  );
}
