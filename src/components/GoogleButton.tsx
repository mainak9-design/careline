"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Provider = "google" | "facebook";
const NAME: Record<Provider, string> = { google: "Google", facebook: "Facebook" };

/** Google + Facebook, stacked. */
export function SignInButtons({ next = "/" }: { next?: string }) {
  return <div className="space-y-3"><GoogleButton next={next} /><GoogleButton next={next} provider="facebook" /></div>;
}

export function GoogleButton({ next = "/", provider = "google" }: { next?: string; provider?: Provider }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function signIn() {
    setBusy(true);
    setError(null);
    const supabase = createClient();
    // Inside the /phone frame, Google and Facebook refuse to be framed: send the whole tab, come back into the frame.
    const framed = window.self !== window.top;
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}${framed ? "&phone=1" : ""}`,
        skipBrowserRedirect: framed,
      },
    });
    if (error) { setError(`${NAME[provider]} sign-in didn't start. Please try again.`); setBusy(false); return; }
    if (framed && data?.url) window.top!.location.href = data.url;
  }
  return (
    <div>
      <button onClick={signIn} disabled={busy} className="btn btn-quiet w-full !min-h-14 text-[17px]">
        {provider === "facebook" ? (
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#0866FF" /><path fill="#fff" d="M15.1 15.47l.53-3.47h-3.33V9.75c0-.95.47-1.88 1.96-1.88h1.51V4.92s-1.37-.23-2.68-.23c-2.74 0-4.53 1.66-4.53 4.66V12H5.53v3.47h3.05V24a12.1 12.1 0 003.72 0v-8.53z" /></svg>
        ) : (
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>
        </svg>
        )}
        {busy ? `Opening ${NAME[provider]}…` : `Continue with ${NAME[provider]}`}
      </button>
      {error && <p role="alert" className="field-error text-center">{error}</p>}
    </div>
  );
}
