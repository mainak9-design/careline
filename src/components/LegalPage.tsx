import { JourneyWoman } from "@/components/PebbleWoman";
import Link from "next/link";
import { Wordmark } from "./Brand";

export type LegalSection = { id: string; title: string; body: React.ReactNode };

/** Plain-language legal pages in the pebble style: summary first, details after. */
export function LegalPage({ title, intro, summary, sections, updated }: {
  title: string; intro: string; summary: string[]; sections: LegalSection[]; updated: string;
}) {
  return (
    <>
      <header className="mx-auto max-w-6xl px-5 sm:px-8 h-20 flex items-center justify-between">
        <Wordmark />
        <nav aria-label="Legal" className="flex items-center gap-1 text-[15px]">
          <Link href="/privacy" className="px-3 min-h-11 inline-flex items-center text-whisper hover:text-ink">Privacy</Link>
          <Link href="/terms" className="px-3 min-h-11 inline-flex items-center text-whisper hover:text-ink">Terms</Link>
        </nav>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-5 sm:px-8 pb-24 grid lg:grid-cols-[220px_1fr] gap-10 lg:gap-16">
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-8">
            <p className="text-[13px] font-semibold text-whisper mb-2">On this page</p>
            <ol className="space-y-1 text-[14px]">
              {sections.map((s, i) => <li key={s.id}><a href={`#${s.id}`} className="text-whisper hover:text-ink inline-flex items-center min-h-11">{i + 1}. {s.title}</a></li>)}
            </ol>
          </nav>
        </aside>
        <article className="max-w-3xl">
          <p className="inline-flex rounded-full bg-soon-soft text-soon px-3 py-1.5 text-[13px] font-medium">Draft for legal review · last updated {updated}</p>
          <div className="flex items-end justify-between gap-6 mt-4">
            <h1 className="text-[40px] sm:text-[52px] leading-[1.05]">{title}</h1>
            <JourneyWoman stage="midlife" className="w-[64px] h-auto shrink-0 hidden sm:block" />
          </div>
          <p className="text-[18px] text-whisper mt-4">{intro}</p>
          <section aria-labelledby="short-h" className="pb-card p-6 sm:p-8 mt-8">
            <h2 id="short-h" className="text-[22px]">The short version</h2>
            <ul className="mt-3 space-y-2.5">
              {summary.map((t) => <li key={t} className="flex gap-3 text-[16px]"><span className="mt-2 size-2 rounded-full bg-accent shrink-0" />{t}</li>)}
            </ul>
          </section>
          <div className="mt-12 space-y-10">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-8">
                <h2 id={`${s.id}-h`} className="text-[24px] sm:text-[28px]">{i + 1}. {s.title}</h2>
                <div className="legal mt-3 space-y-3 text-[16px] leading-relaxed">{s.body}</div>
              </section>
            ))}
          </div>
        </article>
      </main>
      <footer className="border-t border-hairline">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-10 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-whisper">
          <Link href="/" className="pb-link inline-flex items-center min-h-11">Home</Link><Link href="/privacy" className="pb-link inline-flex items-center min-h-11">Privacy</Link><Link href="/terms" className="pb-link inline-flex items-center min-h-11">Terms</Link><Link href="/shop" className="pb-link inline-flex items-center min-h-11">Shop</Link>
          <span>Careline is a symptom diary, not medical advice. In an emergency, call 112.</span>
        </div>
      </footer>
    </>
  );
}
