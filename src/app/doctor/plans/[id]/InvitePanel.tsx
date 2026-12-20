"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy01Icon, Tick02Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import { renewInvite } from "@/app/actions";
import { Icon } from "@/components/Icon";
import { track } from "@/lib/analytics";
import { shortDate } from "@/lib/dates";

export function InvitePanel({ planId, code, expires, expired, origin, patient, demo = false }: { planId: string; code: string; expires: string; expired: boolean; origin: string; patient: string; demo?: boolean }) {
  const router = useRouter();
  const [copied, setCopied] = useState<"link" | "code" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const link = `${origin}/join/${code}`;
  const [phone, setPhone] = useState("");
  // Indian mobile (10 digits, starts 6–9) gets +91; a number typed with its country code is used as is.
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  const waNumber = /^[6-9]\d{9}$/.test(digits) ? `91${digits}` : /^\d{11,15}$/.test(digits) ? digits : null;
  const phoneError = phone.trim() && !waNumber ? "Enter a 10-digit mobile number, or include the country code." : null;
  const message = `Hi ${patient}, please track your symptoms on Careline until our follow-up. Open ${link} or enter code ${code}. It takes about ten seconds a day.`;

  async function copy(what: "link" | "code") {
    try { await navigator.clipboard.writeText(what === "link" ? link : code); setCopied(what); track("invite_shared", { role: "doctor" }); setTimeout(() => setCopied(null), 1800); }
    catch { setError("Copy didn't work here. Select the code and copy it by hand."); }
  }

  return (
    <div className="pb-card p-6 sm:p-8">
      <h2 className="text-[22px]">{expired ? "This invite has expired" : `Send ${patient} her invite`}</h2>
      <p className="text-whisper text-[15px] mb-6">{expired ? "Make a new code and send it again." : `Works once · expires ${shortDate(expires.slice(0, 10))}`}</p>
      {!expired && (
        <>
          <p className="text-[44px] sm:text-[56px] font-semibold tracking-[0.25em] tabular-nums select-all" aria-label={`Invite code ${code.split("").join(" ")}`}>{code}</p>
          <div className="mt-6 max-w-xs">
            <label htmlFor="wa-phone" className="field-label">{patient}&apos;s WhatsApp number <span className="text-whisper font-normal">(optional)</span></label>
            <div className="flex items-center gap-2">
              <span className="text-whisper tabular-nums" aria-hidden="true">+91</span>
              <input id="wa-phone" type="tel" inputMode="tel" autoComplete="off" className="field" placeholder="98765 43210" maxLength={18}
                value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!phoneError} aria-describedby="wa-hint" />
            </div>
            <p id="wa-hint" className="field-hint mt-1.5">Opens her chat directly. Not saved anywhere.</p>
            {phoneError && <p role="alert" className="field-error">{phoneError}</p>}
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            <a className="btn btn-primary" href={`https://wa.me/${waNumber ?? ""}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"
              aria-disabled={!!phoneError} onClick={(e) => { if (phoneError) { e.preventDefault(); return; } track("invite_shared", { role: "doctor", kind: waNumber ? "whatsapp_direct" : "whatsapp" }); }}>
              <Icon icon={WhatsappIcon} size={18} />{waNumber ? `Send to ${patient} on WhatsApp` : "Share on WhatsApp"}
            </a>
            <button className="btn btn-quiet" onClick={() => copy("link")}><Icon icon={copied === "link" ? Tick02Icon : Copy01Icon} size={18} />{copied === "link" ? "Link copied" : "Copy link"}</button>
            <button className="btn btn-quiet" onClick={() => copy("code")}><Icon icon={copied === "code" ? Tick02Icon : Copy01Icon} size={18} />{copied === "code" ? "Code copied" : "Copy code"}</button>
          </div>
        </>
      )}
      <button className="btn btn-quiet mt-4" disabled={pending}
        onClick={() => start(async () => { const r = demo ? { ok: true as const, error: undefined } : await renewInvite(planId); if (!r.ok) setError(r.error ?? "Retry."); else router.refresh(); })}>
        {pending ? "Making a new code…" : "Make a new code"}
      </button>
      {error && <p role="alert" className="field-error">{error}</p>}
      <p className="text-[14px] text-whisper mt-6">When {patient} joins, this page becomes her summary. You&apos;ll only see her logs if she chooses to share them.</p>
    </div>
  );
}
