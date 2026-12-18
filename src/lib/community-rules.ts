/** Mirrors the database checks so people get instant feedback. The database is still the authority. */
export function blockedReason(t: string): string | null {
  if (/(https?:\/\/|www\.|\.com\b|\.in\b|\.org\b)/i.test(t)) return "Links aren't allowed here, to keep everyone safe and anonymous.";
  if (/\+?\d[\d\s-]{8,}\d/.test(t)) return "Phone numbers aren't allowed here, to protect your privacy.";
  if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(t)) return "Email addresses aren't allowed here, to protect your privacy.";
  return null;
}
export function needsCare(t: string) {
  return /(soak|faint|passed out|pass out|severe pain|unbearable|can't stand|suicid|kill myself|end my life|self.?harm|hurt myself|want to die|bleeding (a lot|heavily|so much)|very heavy bleeding)/i.test(t);
}
export const when = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date(iso));
