"use client";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { RefreshIcon, Stethoscope02Icon, UserIcon } from "@hugeicons/core-free-icons";
import { Wordmark } from "@/components/Brand";
import { Icon } from "@/components/Icon";

const W = 390, H = 844, BEZEL = 12;
const sub = (cb: () => void) => { window.addEventListener("resize", cb); return () => window.removeEventListener("resize", cb); };
const size = () => `${window.innerWidth}x${window.innerHeight}`;

/** A realistic phone: bezel, dynamic island, status bar, home indicator, the live app inside. */
export function Phone({ src, title, scale }: { src: string; title: string; scale: number }) {
  return (
    <div style={{ width: (W + BEZEL * 2) * scale, height: (H + BEZEL * 2) * scale }}>
      <div className="origin-top-left rounded-[64px] bg-[#1c1b1a] shadow-[0_40px_90px_-20px_rgba(40,20,35,.55),inset_0_0_0_2px_#3a3634]"
        style={{ width: W + BEZEL * 2, height: H + BEZEL * 2, padding: BEZEL, transform: `scale(${scale})` }}>
        <div className="relative w-full h-full rounded-[52px] overflow-hidden bg-canvas">
          <div className="absolute top-0 inset-x-0 h-[50px] z-20 flex items-center justify-between px-9 text-[16px] font-semibold text-ink bg-canvas/90 backdrop-blur" aria-hidden="true">
            <span>9:41</span>
            <span className="flex items-center gap-1.5">
              <svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5" width="3" height="7" rx="1" fill="currentColor"/><rect x="10" y="2.5" width="3" height="9.5" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg>
              <svg width="26" height="12" viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".5"/><rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor"/><rect x="24" y="4" width="1.5" height="4" rx=".75" fill="currentColor" opacity=".5"/></svg>
            </span>
          </div>
          <div className="absolute top-[11px] left-1/2 -translate-x-1/2 w-[122px] h-[35px] rounded-full bg-black z-30" aria-hidden="true" />
          <iframe src={src} title={title} className="absolute left-0 right-0 bottom-0 w-full border-0" style={{ top: 50, height: H - 50 }} />
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[134px] h-[5px] rounded-full bg-ink/80 z-30 pointer-events-none" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

const PATIENT = { new: "/demo/patient?state=new&intro=1", returning: "/demo/patient" } as const;

export function Stage() {
  const vp = useSyncExternalStore(sub, size, () => "1440x900");
  const [vw, vh] = vp.split("x").map(Number);
  const [who, setWho] = useState<keyof typeof PATIENT>("new");
  const [pKey, setPKey] = useState(0);
  const [dKey, setDKey] = useState(0);
  const scale = Math.min(1, (vh - 170) / (H + BEZEL * 2), (vw - 200) / 2 / (W + BEZEL * 2));

  if (vw < 1024) {
    // On a phone: open each journey full screen, exactly like the installed app.
    return (
      <main id="main" className="min-h-dvh px-5 py-10 pt-[max(2.5rem,env(safe-area-inset-top))] space-y-6">
        <Wordmark href="/demo" />
        <h1 className="text-[34px]">Careline demo</h1>
        <p className="text-whisper">Fictional patients. Nothing you tap is saved.</p>
        <div className="grid gap-3">
          <Link href={PATIENT.new} className="pb-card p-5 font-semibold flex items-center gap-3"><Icon icon={UserIcon} />New patient · Priya</Link>
          <Link href={PATIENT.returning} className="pb-card p-5 font-semibold flex items-center gap-3"><Icon icon={UserIcon} />Returning patient · Ananya</Link>
          <Link href="/demo/doctor" className="pb-card p-5 font-semibold flex items-center gap-3"><Icon icon={Stethoscope02Icon} />Gynaecologist · Dr Meera Iyer</Link>
        </div>
      </main>
    );
  }

  return (
    <main id="main" className="min-h-dvh flex flex-col" style={{ background: "radial-gradient(90% 70% at 50% 0%, #f3e9ef 0%, #f6f4f1 60%)" }}>
      <h1 className="sr-only">Careline demo</h1>
      <header className="flex items-center justify-between px-10 h-20 shrink-0">
        <div className="flex items-center gap-4">
          <Wordmark href="/" />
          <span className="rounded-full bg-accent-soft text-accent px-3 py-1 text-[13px] font-semibold">Live demo · fictional patients</span>
        </div>
        <p className="text-[15px] text-whisper">Ten seconds a day for her. One screen before the visit for her doctor.</p>
      </header>
      <div className="flex-1 flex items-start justify-center gap-16 px-10">
        <section className="flex flex-col items-center gap-4" aria-label="Patient phone">
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-semibold mr-2">Patient</span>
            {(["new", "returning"] as const).map((k) => (
              <button key={k} onClick={() => { setWho(k); setPKey((n) => n + 1); }} aria-pressed={who === k}
                className={`rounded-full px-4 min-h-10 text-[14px] font-medium transition-colors ${who === k ? "bg-ink text-white" : "bg-surface border border-hairline text-whisper hover:text-ink"}`}>
                {k === "new" ? "New · Priya" : "Returning · Ananya"}
              </button>
            ))}
            <button onClick={() => setPKey((n) => n + 1)} className="grid place-items-center size-10 rounded-full hover:bg-surface text-whisper" aria-label="Restart patient phone"><Icon icon={RefreshIcon} size={18} /></button>
          </div>
          <Phone key={`p${pKey}`} src={PATIENT[who]} title="Careline patient app" scale={scale} />
        </section>
        <section className="flex flex-col items-center gap-4" aria-label="Doctor phone">
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-semibold mr-2">Gynaecologist · Dr Meera Iyer</span>
            <button onClick={() => setDKey((n) => n + 1)} className="grid place-items-center size-10 rounded-full hover:bg-surface text-whisper" aria-label="Restart doctor phone"><Icon icon={RefreshIcon} size={18} /></button>
          </div>
          <Phone key={`d${dKey}`} src="/demo/doctor" title="Careline doctor app" scale={scale} />
        </section>
      </div>
    </main>
  );
}
