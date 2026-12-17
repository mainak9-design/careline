import { Moon } from "@/components/Moon";

export const metadata = { title: "Offline · Careline" };

export default function Offline() {
  return (
    <main id="main" className="min-h-dvh grid place-items-center px-6 text-center">
      <div className="grid place-items-center gap-5 max-w-sm">
        <Moon size={96} mood="soft" />
        <h1 className="text-[30px]">You&apos;re offline</h1>
        <p className="text-whisper">Careline needs a connection to show and save your log. Your earlier logs are safe. Try again when you&apos;re back online.</p>
        <a href="/patient" className="btn btn-primary">Try again</a>
      </div>
    </main>
  );
}
