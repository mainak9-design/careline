import Link from "next/link";
import { LogoMark } from "./LogoMark";

/** Logo lockup: the C-pebble mark, "care" in ink and "line" in plum. */
export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2 min-h-11 font-semibold tracking-[-0.02em] text-[20px]" aria-label="Careline home">
      <LogoMark size={30} className="transition-transform duration-300 group-hover:-rotate-6" />
      <span>care<span className="text-accent">line</span></span>
    </Link>
  );
}
