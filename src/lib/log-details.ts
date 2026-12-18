import { EXTRA_LABELS, RELIEF_SHORT, type DailyLog } from "./types";

/** One readable line for the extra details of a day: "9 changes · clots · pain relief helped · acne, bloating". */
export function detailsLine(l: DailyLog): string {
  const parts: string[] = [];
  if (typeof l.pads === "number") parts.push(`${l.pads} ${l.pads === 1 ? "change" : "changes"}`);
  if (l.clots === true) parts.push("clots");
  if (l.relief) parts.push(RELIEF_SHORT[l.relief]);
  if (l.extras?.length) parts.push(l.extras.map((x) => EXTRA_LABELS[x].toLowerCase()).join(", "));
  return parts.join(" · ");
}
