import "server-only";
import { createElement, type ReactElement } from "react";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { today } from "../dates";
import { SummaryDocument, type SummaryInput } from "./SummaryDocument";

/** Renders the summary PDF and returns it as a download. Never cached: it is health data. */
export async function pdfResponse(input: SummaryInput, who: string) {
  const buf = await renderToBuffer(createElement(SummaryDocument, input) as unknown as ReactElement<DocumentProps>);
  const safe = who.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "summary";
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="careline-${safe}-${today()}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
