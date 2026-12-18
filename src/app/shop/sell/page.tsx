import { Float } from "@/components/motion";
import { PebbleWoman } from "@/components/PebbleWoman";
import { ProductArt } from "@/components/ProductArt";
import { ShopHeader } from "../ShopHeader";
import { SellForm } from "./SellForm";

export const metadata = {
  title: "Sell with Careline",
  description: "Tell us about your period pain relief or period product. We verify every seller and test every product before listing.",
};

export default function Sell() {
  return (
    <>
      <ShopHeader sell={false} />
      <main id="main" className="mx-auto max-w-6xl px-5 sm:px-8 pb-24 grid lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-14 items-start pt-4 sm:pt-8">
        <div className="lg:sticky lg:top-8">
          <p className="text-accent font-semibold">Sell with Careline</p>
          <h1 className="text-[38px] sm:text-[52px] leading-[1.05] mt-2">Tell us about what you make.</h1>
          <p className="text-[18px] text-whisper mt-4">We&apos;re building a small shelf of products women can trust. Here&apos;s what happens after you send this:</p>
          <ol className="mt-6 space-y-3">
            {[
              ["We read it", "Within 5 working days, a person replies by email."],
              ["We verify you", "Company registration, GST, licences and where it's made."],
              ["We test the product", "Certificates reviewed and samples tried. A clinician checks every claim."],
              ["You're listed", "Only then does it appear in the shop."],
            ].map(([t, b], i) => (
              <li key={t} className="flex gap-4 rounded-[20px] bg-surface p-4 shadow-[var(--pb-shadow-card)]">
                <span className="grid place-items-center size-9 shrink-0 rounded-full bg-accent-soft text-accent font-semibold">{i + 1}</span>
                <span><span className="block font-semibold">{t}</span><span className="block text-[15px] text-whisper">{b}</span></span>
              </li>
            ))}
          </ol>
          <div className="hidden lg:flex items-end gap-2 mt-10" aria-hidden="true">
            <Float><PebbleWoman pose="wave" hair="bun" tone={5} dress="energy" className="w-[80px] h-auto" /></Float>
            <Float delay={0.9}><ProductArt kind="patch" size={92} /></Float>
          </div>
        </div>
        <SellForm />
      </main>
    </>
  );
}
