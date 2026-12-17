import { Wordmark } from "@/components/Brand";

export const metadata = { title: "Setup needed · Careline" };

export default function SetupPage() {
  return (
    <main id="main" className="min-h-dvh grid place-items-center px-5">
      <div className="pb-card max-w-lg p-8">
        <Wordmark />
        <h1 className="text-[26px] mt-6 mb-3">Connect Supabase to continue</h1>
        <p className="text-whisper mb-4">This copy of Careline has no database yet. Add your Supabase URL and anon key to <code>.env.local</code> (locally) or to the Vercel project&apos;s environment variables, then reload.</p>
        <p className="text-whisper">See <code>README.md</code> → Setup.</p>
      </div>
    </main>
  );
}
