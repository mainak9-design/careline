import { TrackOnView } from "@/components/Analytics";
import { Enter, Float } from "@/components/motion";
import { PebbleWoman } from "@/components/PebbleWoman";
import { ProductArt } from "@/components/ProductArt";
import { ShopShelf } from "@/components/ShopShelf";
import { ShopHeader } from "./ShopHeader";

export const metadata = {
  title: "Shop · Careline",
  description: "A small, careful shop for period pain relief and period products. Every vendor verified and every product tested before it's listed.",
};

export default function Shop() {
  return (
    <>
      <TrackOnView event="shop_viewed" />
      <ShopHeader />
      <main id="main" className="mx-auto max-w-6xl px-5 sm:px-8 pb-24">
        {/* Intro */}
        <section className="grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center pt-6 pb-14 sm:pt-10 sm:pb-20">
          <Enter>
            <p className="text-accent font-semibold">Careline Shop · starting small</p>
            <h1 className="text-[40px] sm:text-[56px] leading-[1.04] mt-2">Things that help on hard days.</h1>
            <p className="text-[18px] sm:text-[19px] text-whisper mt-5 max-w-xl">A short shelf of period pain relief and period products. Every vendor is verified and every product is tested before it&apos;s listed here.</p>
            <div className="mt-6 rounded-[20px] bg-accent-soft p-4 sm:p-5 max-w-xl">
              <p className="text-[15px]"><span className="font-semibold">We&apos;re opening slowly.</span> While the first sellers go through our checks, each card shows what the product does and one example you can explore on another site. Those examples are <span className="font-semibold">not yet checked by Careline</span>.</p>
            </div>
          </Enter>
          <Enter delay={0.12} className="justify-self-center w-full max-w-[420px]">
            <div className="relative w-full aspect-[5/4]" aria-hidden="true">
            <div className="absolute inset-[8%] rounded-[40%] blur-2xl" style={{ background: "radial-gradient(closest-side, #ecdbe5, transparent)" }} />
            <Float className="absolute left-[6%] top-[10%]"><ProductArt kind="bag" size={124} /></Float>
            <Float delay={0.8} className="absolute right-[6%] top-[4%]"><ProductArt kind="cup" size={104} /></Float>
            <Float delay={1.5} className="absolute right-[18%] bottom-[4%]"><ProductArt kind="tens" size={112} /></Float>
            <Float delay={0.4} className="absolute left-[16%] bottom-[2%]"><PebbleWoman pose="hold" hair="curly" tone={6} dress="plum" hold="pain" className="w-[92px] h-auto" /></Float>
            </div>
          </Enter>
        </section>

        <ShopShelf />
      </main>
    </>
  );
}
