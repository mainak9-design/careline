import { safeNext } from "@/lib/safe-next";
import { PhoneView } from "./PhoneView";

export const metadata = { title: "Careline · phone view", robots: { index: false } };

/** The real app inside a phone frame, for live demos in a desktop browser. */
export default async function PhonePage(props: PageProps<"/phone">) {
  const sp = await props.searchParams;
  const src = safeNext(typeof sp.src === "string" ? sp.src : null, "/");
  return <PhoneView src={src.startsWith("/phone") ? "/" : src} />;
}
