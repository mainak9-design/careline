import Link from "next/link";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { TrackOnView } from "./Analytics";
import { Icon } from "./Icon";
import { Enter } from "./motion";
import { ProductArt } from "./ProductArt";
import { ShopShelf } from "./ShopShelf";

/** The shop inside the app shell (tabs stay), reached from Learn. */
export function InAppShop({ base = "" }: { base?: string }) {
  return (
    <div className="space-y-8">
      <TrackOnView event="shop_viewed" role="patient" />
      <Enter>
        <Link href={`${base}/patient/learn`} className="pb-link inline-flex items-center gap-1 text-[15px] font-medium min-h-10"><Icon icon={ArrowLeft01Icon} size={16} />Learn</Link>
        <div className="flex items-end justify-between gap-6 mt-1">
          <div>
            <h1 className="text-[34px] sm:text-[44px]">Shop</h1>
            <p className="text-whisper text-[17px] mt-1">Things that help on hard days. Every vendor verified, every product tested before it&apos;s listed.</p>
          </div>
          <span className="hidden sm:flex -space-x-6 shrink-0" aria-hidden="true"><ProductArt kind="bag" size={72} /><ProductArt kind="cup" size={64} /></span>
        </div>
        <p className="mt-4 rounded-[18px] bg-accent-soft p-4 text-[15px]"><span className="font-semibold">Opening slowly.</span> Each card links to one example on another site while our first sellers go through checks. Examples are <span className="font-semibold">not yet checked by Careline</span>.</p>
      </Enter>
      <ShopShelf />
    </div>
  );
}
