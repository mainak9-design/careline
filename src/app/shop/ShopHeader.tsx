import Link from "next/link";
import { Wordmark } from "@/components/Brand";
import { getSession } from "@/lib/data";

export async function ShopHeader({ sell = true }: { sell?: boolean }) {
  const { profile } = await getSession();
  const home = profile ? (profile.role === "doctor" ? "/doctor" : "/patient") : "/";
  return (
    <header className="mx-auto max-w-6xl px-5 sm:px-8 h-20 flex items-center justify-between gap-3">
      <Wordmark href={home} />
      <nav aria-label="Shop" className="flex items-center gap-1 text-[15px]">
        <Link href="/shop" className="px-3 min-h-11 inline-flex items-center text-whisper hover:text-ink transition-colors">Shop</Link>
        {sell && <Link href="/shop/sell" className="btn btn-quiet !min-h-11 text-[15px]">Sell with us</Link>}
        {!sell && <Link href={home} className="btn btn-quiet !min-h-11 text-[15px]">{profile ? "Back to Careline" : "Home"}</Link>}
      </nav>
    </header>
  );
}
