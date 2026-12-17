// All dates are plain calendar days ("YYYY-MM-DD"), computed in UTC to avoid timezone drift.
const DAY = 86_400_000;

export const toDay = (d: Date) => d.toISOString().slice(0, 10);
export const parseDay = (s: string) => Date.parse(s + "T00:00:00Z");
export const addDays = (s: string, n: number) => toDay(new Date(parseDay(s) + n * DAY));
export const daysBetween = (a: string, b: string) => Math.round((parseDay(b) - parseDay(a)) / DAY);

/** Today in India (the pilot market), as YYYY-MM-DD. */
export function today(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function shortDate(s: string): string {
  return `${Number(s.slice(8, 10))} ${MONTHS[Number(s.slice(5, 7)) - 1]}`;
}
export function rangeLabel(a: string, b: string): string {
  return a.slice(5, 7) === b.slice(5, 7)
    ? `${Number(a.slice(8, 10))}–${shortDate(b)}`
    : `${shortDate(a)} – ${shortDate(b)}`;
}
