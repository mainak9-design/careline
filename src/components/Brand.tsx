import Link from "next/link";
import { PebbleShape } from "./Pebble";

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 min-h-11 font-semibold tracking-tight text-[19px]" aria-label="Careline home">
      <PebbleShape colour="var(--pb-accent)" size={26} rotate={-12} />
      <span>careline</span>
    </Link>
  );
}
