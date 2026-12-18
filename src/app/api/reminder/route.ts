/**
 * A daily reminder as a calendar file (.ics). Works on every phone, including iPhones
 * where web push needs the app on the Home Screen. No health details, no account data.
 */
export function GET(req: Request) {
  const url = new URL(req.url);
  const morning = url.searchParams.get("slot") === "morning";
  const hh = morning ? "09" : "20";
  const now = new Date();
  const d = new Date(now.getTime() + 24 * 3600 * 1000);
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const app = `${url.origin}/patient`;
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Careline//Daily reminder//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:careline-daily-${hh}@careline`,
    `DTSTAMP:${stamp}`,
    // Floating local time: the reminder follows the phone's own time zone.
    `DTSTART:${ymd}T${hh}0000`,
    `DTEND:${ymd}T${hh}0500`,
    "RRULE:FREQ=DAILY",
    "SUMMARY:Careline · ten seconds for today",
    `DESCRIPTION:Tap a pebble in Careline: ${app}`,
    `URL:${app}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Careline · ten seconds for today", "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
  return new Response(ics, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="careline-reminder-${morning ? "9am" : "8pm"}.ics"`,
      "cache-control": "no-store",
    },
  });
}
