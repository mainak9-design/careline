import Link from "next/link";
import { ArrowRight01Icon, ArrowUpRight01Icon, CheckmarkBadge01Icon, Stethoscope02Icon, TestTube01Icon, UserCheck01Icon } from "@hugeicons/core-free-icons";
import { OutLink } from "@/app/shop/ShopBits";
import { Icon } from "./Icon";
import { Reveal } from "./motion";
import { METRIC_META } from "./Pebble";
import { PebbleWoman } from "./PebbleWoman";
import { ProductArt } from "./ProductArt";
import { SHOP } from "@/lib/shop";

const CHECKS = [
  { icon: UserCheck01Icon, title: "Vendor verified", body: "Company registration, GST and licences checked before a seller can list anything." },
  { icon: TestTube01Icon, title: "Product tested", body: "Safety and quality certificates reviewed, and samples tried by our team." },
  { icon: Stethoscope02Icon, title: "Claims checked", body: "A clinician reads every description. Nothing promises a cure." },
  { icon: CheckmarkBadge01Icon, title: "Kept honest", body: "Problems reported by buyers are looked into, and products can be taken down." },
];

const tint = (c: string) => `color-mix(in srgb, ${c} 13%, #ffffff)`;

/** The shop's checks, shelf and seller invitation: shared by the public /shop and the in-app shop. */
export function ShopShelf() {
  const groups = ["Pain relief", "Period products"] as const;
  return (
    <>
        {/* Checks */}
      <section aria-labelledby="checks-h" className="pb-card p-6 sm:p-9">
        <h2 id="checks-h" className="text-[26px] sm:text-[32px]">How a product gets on this shelf</h2>
        <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          {CHECKS.map((c, i) => (
            <Reveal as="li" key={c.title} delay={i * 0.06} className="rounded-[20px] bg-canvas p-5">
              <span className="flex items-center gap-3">
                <span className="grid place-items-center size-10 rounded-full bg-white text-accent shadow-[0_1px_2px_rgba(28,27,26,.08)]"><Icon icon={c.icon} size={20} /></span>
                <span className="text-[13px] font-semibold text-whisper">Step {i + 1}</span>
              </span>
              <h3 className="text-[18px] font-semibold mt-3">{c.title}</h3>
              <p className="text-[15px] text-whisper mt-1">{c.body}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Shelf */}
      {groups.map((grp) => (
        <section key={grp} aria-labelledby={`g-${grp}`} className="mt-14 sm:mt-20">
          <h2 id={`g-${grp}`} className="text-[28px] sm:text-[36px]">{grp}</h2>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
            {SHOP.filter((p) => p.group === grp).map((p, i) => {
              const colour = METRIC_META[p.metric].colour;
              return (
                <Reveal as="li" key={p.id} delay={i * 0.06} className="pb-card overflow-hidden flex flex-col">
                  <OutLink href={p.example.url} label={`See an example: ${p.example.label} on ${p.example.site} (opens a new tab)`}
                    className="group relative grid place-items-center h-[180px] transition-colors" >
                    <span className="absolute inset-0" style={{ background: tint(colour) }} />
                    <span className="relative transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[-3deg]"><ProductArt kind={p.kind} size={120} /></span>
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-medium">
                      Example<Icon icon={ArrowUpRight01Icon} size={14} />
                    </span>
                  </OutLink>
                  <div className="p-5 sm:p-6 flex flex-col flex-1">
                    <span className="text-[13px] font-semibold" style={{ color: colour }}>{p.group}</span>
                    <h3 className="text-[21px] font-semibold mt-0.5">{p.name}</h3>
                    <p className="text-[15px] mt-2">{p.helps}</p>
                    {p.care && <p className="text-[14px] text-whisper mt-2">{p.care}</p>}
                    <div className="mt-auto pt-5">
                      <p className="text-[13px] text-whisper">Example to explore · not yet checked by Careline</p>
                      <OutLink href={p.example.url} className="pb-link inline-block font-medium text-[15px] py-2">
                        {p.example.label} on <span className="whitespace-nowrap">{p.example.site}<Icon icon={ArrowUpRight01Icon} size={15} className="inline align-[-2px] ml-1" /></span>
                      </OutLink>
                      <p className="mt-3 inline-flex rounded-full bg-canvas px-3 py-1.5 text-[13px] font-medium">Coming to Careline soon</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
            {grp === "Period products" && (
              <Reveal as="li" delay={0.12} className="sm:col-span-2 relative overflow-hidden rounded-[28px] bg-ink text-white p-7 sm:p-9 flex flex-col justify-between gap-6">
                <div>
                  <h2 className="text-[28px] sm:text-[34px] leading-tight">Make something that helps?</h2>
                  <p className="text-[16px] sm:text-[17px] text-white/75 mt-3 max-w-md">We&apos;re looking for a few honest makers of pain relief and period products. We verify every seller and test every product before it goes on the shelf.</p>
                </div>
                <div className="flex items-end justify-between gap-4">
                  <Link href="/shop/sell" className="btn bg-white text-ink hover:bg-white/90">Sell with Careline<Icon icon={ArrowRight01Icon} size={18} /></Link>
                  <span className="flex items-end" aria-hidden="true">
                    <PebbleWoman pose="wave" hair="scarf" scarf="energy" tone={3} dress="mood" className="w-[64px] sm:w-[84px] lg:w-[104px] h-auto" />
                    <PebbleWoman pose="hold" hair="long" hairColour="brown" tone={1} dress="flow" hold="energy" className="w-[70px] sm:w-[92px] lg:w-[114px] h-auto -ml-2" />
                  </span>
                </div>
              </Reveal>
            )}
          </ul>
        </section>
      ))}

      <p className="text-[14px] text-whisper mt-10 max-w-3xl">Careline doesn&apos;t earn anything from the example links. Products here don&apos;t replace medical care: if pain stops your day or bleeding is very heavy, talk to your doctor. In an emergency, call 112.</p>
    </>
  );
}
