import "server-only";
import { sendNotification, setVapidDetails } from "web-push";

const PUB = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const PRIV = process.env.VAPID_PRIVATE_KEY;
let ready = false;
function setup() {
  if (ready || !PUB || !PRIV) return ready;
  setVapidDetails(process.env.VAPID_SUBJECT || "mailto:reminders@careline.example", PUB, PRIV);
  return (ready = true);
}

export type PushTarget = { endpoint: string; p256dh: string; auth: string };

/** Sends a notification. The text never contains health data. Returns expired endpoints so they can be removed. */
export async function sendPush(targets: PushTarget[], msg: { title: string; body: string; url: string }) {
  if (!setup()) return { ok: 0, gone: [] as string[] };
  let ok = 0; const gone: string[] = [];
  await Promise.all(targets.map(async (t) => {
    try {
      await sendNotification({ endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } }, JSON.stringify(msg), { TTL: 6 * 3600, urgency: "normal" });
      ok++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) gone.push(t.endpoint);
    }
  }));
  return { ok, gone };
}
