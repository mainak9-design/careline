import type { Metric } from "./types";

export type ProductArtKind = "patch" | "bag" | "belt" | "tens" | "cup" | "pants";

export type ShopItem = {
  id: string;
  name: string;
  kind: ProductArtKind;
  metric: Metric;
  group: "Pain relief" | "Period products";
  helps: string;
  care?: string;
  /** A real product to explore elsewhere. Not yet checked by Careline: never shown as verified. */
  example: { label: string; site: string; url: string };
};

/** The first shelf: product types, each with one example. Links checked 18 Dec 2026. */
export const SHOP: ShopItem[] = [
  {
    id: "heat-patch", name: "Heat patches", kind: "patch", metric: "pain", group: "Pain relief",
    helps: "Stick-on warmth for cramps that lasts hours and hides under clothes. Heat relaxes the womb muscle.",
    care: "Single use. Never on broken skin or while you sleep on it.",
    example: { label: "Sirona Pain Relief Heat Patch", site: "thesirona.com", url: "https://thesirona.com/products/sirona-pain-relief-heat-patch-pack-of-3" },
  },
  {
    id: "hot-water-bag", name: "Hot water bag", kind: "bag", metric: "pain", group: "Pain relief",
    helps: "The classic. Warmth on your lower belly or back eases cramps, and it lasts for years.",
    care: "Warm, not boiling, water. Always use a cover.",
    example: { label: "Tata 1mg Hot Water Bag with fleece cover", site: "1mg.com", url: "https://www.1mg.com/otc/tata-1mg-hot-water-bag-with-adjustable-fleece-cover-leak-proof-long-lasting-heat-for-period-cramps-pain-relief-red-otc1043294" },
  },
  {
    id: "heating-belt", name: "Electric heating belt", kind: "belt", metric: "energy", group: "Pain relief",
    helps: "Steady heat you can wear around your belly or back, with settings to choose how warm.",
    care: "Use a timer, and don't fall asleep with it on.",
    example: { label: "Tata 1mg Electric Heating Belt", site: "1mg.com", url: "https://www.1mg.com/otc/tata-1mg-electric-heating-belt-for-pain-relief-period-cramps-2-thermostat-regular-otc1037363" },
  },
  {
    id: "tens", name: "TENS device", kind: "tens", metric: "mood", group: "Pain relief",
    helps: "Small pads send gentle electrical pulses that can dull period pain, without medicine.",
    care: "Ask a doctor first if you're pregnant, have a pacemaker or epilepsy.",
    example: { label: "Welme Period Pain Relief Device", site: "1mg.com", url: "https://www.1mg.com/otc/welme-period-pain-relief-device-otc767936" },
  },
  {
    id: "cup", name: "Menstrual cup", kind: "cup", metric: "flow", group: "Period products",
    helps: "A reusable silicone cup that collects flow for several hours. Less waste, fewer changes.",
    care: "Sizes differ by body and after childbirth. Boil to clean between periods.",
    example: { label: "Sirona Reusable Menstrual Cup", site: "thesirona.com", url: "https://thesirona.com/products/sirona-reusable-menstrual-cup-for-women" },
  },
  {
    id: "period-underwear", name: "Period underwear", kind: "pants", metric: "flow", group: "Period products",
    helps: "Washable, absorbent pants for light days, nights, or as back-up with a cup.",
    care: "Change as often as a pad on heavy days. Rinse in cold water first.",
    example: { label: "Nykd FlowSafe pad-free hipster", site: "nykdbynykaa.com", url: "https://nykdbynykaa.com/products/nykd-by-nykaa-flowsafe-pad-free-hipster-panty-nyp388-black" },
  },
];
