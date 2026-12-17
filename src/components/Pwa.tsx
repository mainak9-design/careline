"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Cancel01Icon, Share01Icon, SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { track } from "@/lib/analytics";
import { Icon } from "./Icon";

/** Registers the service worker in production only (dev reloads must stay instant). */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    const onInstalled = () => track("app_installed");
    window.addEventListener("appinstalled", onInstalled);
    return () => window.removeEventListener("appinstalled", onInstalled);
  }, []);
  return null;
}

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
const DISMISS = "careline.install.dismissed";
const noop = () => () => {};
const envSnapshot = () => {
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  let dismissed = false; try { dismissed = localStorage.getItem(DISMISS) === "1"; } catch {}
  return `${standalone ? 1 : 0}${ios ? 1 : 0}${dismissed ? 1 : 0}`;
};

/** "Add Careline to your home screen": a one-tap install on Android/Chrome, two-step instructions on iPhone. */
export function InstallCard() {
  const env = useSyncExternalStore(noop, envSnapshot, () => "100");
  const [standalone, ios, dismissedAtLoad] = env.split("").map((c) => c === "1");
  const [prompt, setPrompt] = useState<BIPEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e as BIPEvent); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (standalone || dismissedAtLoad || dismissed || (!ios && !prompt)) return null;
  const close = () => { try { localStorage.setItem(DISMISS, "1"); } catch {} setDismissed(true); };

  return (
    <div className="pb-card p-5 flex items-start gap-4">
      <span className="grid place-items-center size-12 shrink-0 rounded-[16px] bg-accent-soft text-accent"><Icon icon={SmartPhone01Icon} size={24} /></span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Add Careline to your home screen</p>
        {ios ? (
          <p className="text-[15px] text-whisper mt-1">
            Tap <span className="inline-flex items-center gap-1 align-middle text-ink"><Icon icon={Share01Icon} size={16} />Share</span> in Safari, then <span className="text-ink">Add to Home Screen</span>. It opens like an app, full screen.
          </p>
        ) : (
          <>
            <p className="text-[15px] text-whisper mt-1">It opens like an app, full screen, one tap from your home screen.</p>
            <button className="btn btn-primary mt-3" onClick={async () => { await prompt!.prompt(); const c = await prompt!.userChoice; if (c.outcome === "accepted") track("app_installed"); setPrompt(null); }}>Install the app</button>
          </>
        )}
      </div>
      <button onClick={close} className="grid place-items-center size-11 -m-2 rounded-full text-whisper hover:bg-canvas" aria-label="Not now"><Icon icon={Cancel01Icon} size={18} /></button>
    </div>
  );
}
