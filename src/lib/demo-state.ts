"use client";
/** The demo keeps what you tapped in the page address (nothing is saved anywhere). */
export const DEMO_KEYS = ["log", "period"] as const;

export function demoHref(path: string, set: Record<string, string | null> = {}) {
  const cur = new URLSearchParams(window.location.search);
  const next = new URLSearchParams();
  for (const k of DEMO_KEYS) { const v = cur.get(k); if (v) next.set(k, v); }
  for (const [k, v] of Object.entries(set)) { if (v === null) next.delete(k); else next.set(k, v); }
  const qs = next.toString();
  return path + (path.includes("?") ? (qs ? "&" + qs : "") : (qs ? "?" + qs : ""));
}

/** Current page with extra demo state, without the one-off intro flag. */
export function demoHere(set: Record<string, string | null>) {
  const cur = new URLSearchParams(window.location.search);
  cur.delete("intro"); cur.delete("joined");
  for (const [k, v] of Object.entries(set)) { if (v === null) cur.delete(k); else cur.set(k, v); }
  return window.location.pathname + "?" + cur.toString();
}
