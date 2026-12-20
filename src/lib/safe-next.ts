// Only allow redirects back into this app (never to another site).
export function safeNext(value: string | null | undefined, fallback = "/"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}

/** Where a user who already has a profile lands after sign-in (same rule /onboarding uses). */
export function homeFor(role: string, next: string): string {
  if (next.startsWith("/join/") || next.startsWith("/admin")) return next;
  return role === "doctor" ? "/doctor" : "/patient";
}
