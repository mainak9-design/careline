"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { RefreshIcon } from "@hugeicons/core-free-icons";
import { Wordmark } from "@/components/Brand";
import { Icon } from "@/components/Icon";
import { Phone } from "../demo/Stage";

const sub = (cb: () => void) => { window.addEventListener("resize", cb); return () => window.removeEventListener("resize", cb); };
const size = () => `${window.innerWidth}x${window.innerHeight}`;

export function PhoneView({ src }: { src: string }) {
  const vp = useSyncExternalStore(sub, size, () => "1440x900");
  const [vw, vh] = vp.split("x").map(Number);
  const [key, setKey] = useState(0);
  const scale = Math.min(1, (vh - 110) / 868);
  // On a real phone there is nothing to frame: open the app itself.
  useEffect(() => { if (window.innerWidth < 640) window.location.replace(src); }, [src]);
  if (vw < 640) return null;
  return (
    <main id="main" className="min-h-dvh flex flex-col items-center" style={{ background: "radial-gradient(90% 70% at 50% 0%, #f3e9ef 0%, #f6f4f1 60%)" }}>
      <header className="w-full flex items-center justify-between px-10 h-20 shrink-0">
        <Wordmark href="/" />
        <div className="flex items-center gap-3 text-[14px] text-whisper">
          <span>Phone view · the real app</span>
          <button onClick={() => setKey((k) => k + 1)} className="grid place-items-center size-10 rounded-full hover:bg-surface" aria-label="Reload the app"><Icon icon={RefreshIcon} size={18} /></button>
        </div>
      </header>
      <Phone key={key} src={src} title="Careline" scale={scale} />
    </main>
  );
}
