"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Moon } from "@/components/Moon";
import { demoHref } from "@/lib/demo-state";

export function ConnectDoctor({ base = "" }: { base?: string }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="pb-card p-6 sm:p-8 h-full">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[22px]">Connect your doctor</h2>
          <p className="text-whisper text-[15px]">enter the 6-character code they sent you</p>
        </div>
        <Moon size={52} />
      </div>
      <form className="mt-6 flex flex-col sm:flex-row gap-3" noValidate onSubmit={(e) => {
        e.preventDefault();
        const c = code.trim().toUpperCase();
        if (!/^[A-Z2-9]{6}$/.test(c)) { setError("Codes are 6 letters or digits, like K7PM3Q."); return; }
        router.push(base ? demoHref(`${base}/join/${c}`) : `/join/${c}`);
      }}>
        <label htmlFor="invite-code" className="sr-only">Invite code</label>
        <input id="invite-code" value={code} onChange={(e) => { setCode(e.target.value); setError(null); }} maxLength={6}
          autoCapitalize="characters" autoComplete="off" placeholder="K7PM3Q" className="field uppercase tracking-[0.3em] font-semibold sm:max-w-44"
          aria-invalid={!!error} aria-describedby={error ? "code-err" : undefined} />
        <button className="btn btn-primary">Connect</button>
      </form>
      {error && <p id="code-err" role="alert" className="field-error">{error}</p>}
      <p className="text-[14px] text-whisper mt-4">No code? You can still log on your own and connect later.</p>
    </div>
  );
}
