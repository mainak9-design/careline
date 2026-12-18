"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Add01Icon, Delete02Icon, Upload04Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/Icon";
import { track } from "@/lib/analytics";
import { today } from "@/lib/dates";
import { GROUP_LABELS, TESTS, TEST_KEYS, looksMisread, parseReport, vsRange, type Found, type LabGroup } from "@/lib/labs";
import { saveReport } from "@/app/report-actions";

type Stage = "pick" | "reading" | "check" | "saved";
type Row = Found & { key: string };

const ACCEPT = "image/jpeg,image/png,image/webp,application/pdf";
let uid = 0;
const blank = (): Row => ({ key: `r${uid++}`, test: "other", name: "", value: "", unit: "", ref_low: "", ref_high: "" });

/** PDFs with a text layer are read directly; scanned pages are drawn and read like a photo. */
async function readPdf(file: File, onProgress: (p: number) => void): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/vendor/pdf.worker.min.mjs";
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages = Math.min(doc.numPages, 6);
  const out: string[] = [];
  for (let i = 1; i <= pages; i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    const rows = new Map<number, { x: number; s: string }[]>();
    for (const it of tc.items as { str?: string; transform?: number[] }[]) {
      if (!it.str?.trim() || !it.transform) continue;
      const y = Math.round(it.transform[5] / 3) * 3;
      const row = rows.get(y) ?? [];
      row.push({ x: it.transform[4], s: it.str });
      rows.set(y, row);
    }
    const text = [...rows.entries()].sort((a, b) => b[0] - a[0]).map(([, r]) => r.sort((a, b) => a.x - b.x).map((p) => p.s).join(" ")).join("\n");
    if (text.replace(/\s/g, "").length > 40) { out.push(text); onProgress(i / pages); continue; }
    // A scanned page: draw it, then read it on the device.
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width; canvas.height = viewport.height;
    await page.render({ canvas, canvasContext: canvas.getContext("2d")!, viewport } as Parameters<typeof page.render>[0]).promise;
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
    if (blob) out.push(await readImage(blob, (p) => onProgress((i - 1 + p) / pages)));
  }
  return out.join("\n");
}

/** Enlarge small images to about 2400 px wide, in grey: small decimal points survive OCR far better. */
async function prepare(file: Blob): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    if (bmp.width >= 1600) { bmp.close(); return file; } // already sharp enough
    const scale = Math.min(3, 2400 / bmp.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.filter = "grayscale(1)";
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    return (await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"))) ?? file;
  } catch { return file; }
}

/** On-device OCR (Tesseract). The image never leaves the phone; only the reading model is downloaded once. */
async function readImage(file: Blob, onProgress: (p: number) => void): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, { logger: (m: { status: string; progress: number }) => { if (m.status === "recognizing text") onProgress(m.progress); } });
  try { return (await worker.recognize(await prepare(file))).data.text; } finally { await worker.terminate(); }
}

export function ReportScanner({ demo = false, sample }: { demo?: boolean; sample?: string }) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("pick");
  const [progress, setProgress] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [date, setDate] = useState(today());
  const [keep, setKeep] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function read(f: File) {
    setNote(null); setFile(f); setStage("reading"); setProgress(0);
    setPreview((old) => { if (old) URL.revokeObjectURL(old); return f.type.startsWith("image/") ? URL.createObjectURL(f) : null; });
    try {
      const text = f.type === "application/pdf" ? await readPdf(f, setProgress) : await readImage(f, setProgress);
      const { found, date: d } = parseReport(text);
      if (d && d <= today()) setDate(d);
      setRows(found.length ? found.map((x) => ({ ...x, key: `r${uid++}` })) : [blank()]);
      setNote(found.length ? `Found ${found.length} values. Check each one against your report before saving.` : "We couldn't find values we know. Add them by hand below, or try a clearer, flat photo in good light.");
      track("report_scanned", { count: found.length, kind: f.type === "application/pdf" ? "pdf" : "photo" });
      setStage("check");
    } catch {
      setRows([blank()]);
      setNote("We couldn't read this file. You can add the values by hand below.");
      setStage("check");
    }
  }

  async function trySample() {
    if (!sample) return;
    const res = await fetch(sample);
    const blob = await res.blob();
    await read(new File([blob], "sample-report.png", { type: "image/png" }));
  }

  const set = (key: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  function submit(fd: FormData) {
    fd.set("rows", JSON.stringify(rows.map((r) => ({ test: r.test, name: r.name, value: r.value, unit: r.unit, ref_low: r.ref_low, ref_high: r.ref_high }))));
    fd.set("report_date", date);
    if (keep && file) fd.set("file", file); else fd.delete("file");
    if (keep) fd.set("keep", "on"); else fd.delete("keep");
    setError(null);
    if (demo) { setStage("saved"); return; }
    start(async () => {
      const res = await saveReport({ ok: false }, fd);
      if (!res.ok) { setError(res.error ?? "We couldn't save this."); return; }
      track("report_saved", { count: rows.filter((r) => r.value.trim()).length });
      setStage("saved");
      router.refresh();
    });
  }

  if (stage === "saved") {
    return (
      <div className="pb-card p-6 sm:p-8" role="status">
        <p className="inline-flex items-center gap-2 text-energy font-medium text-[17px]"><Icon icon={CheckmarkCircle02Icon} size={22} />{demo ? "Saved (demo: nothing is stored)" : "Report saved"}</p>
        <p className="text-whisper mt-1">{demo ? "In the real app these values join her timeline and her doctor's summary." : "The values now sit next to your pebbles on your timeline, and in your doctor's summary while you share."}</p>
        <button type="button" className="btn btn-quiet mt-5" onClick={() => { setRows([]); setFile(null); setKeep(false); setStage("pick"); }}>Add another report</button>
      </div>
    );
  }

  return (
    <div className="pb-card p-6 sm:p-8 space-y-5">
      {stage === "pick" && (
        <>
          <div>
            <h2 className="text-[22px]">Add a report</h2>
            <p className="text-whisper text-[15px] mt-1">A photo of a blood test or check-up report, or the PDF from your lab. It is read on this phone: nothing is sent anywhere while it is read.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={() => fileInput.current?.click()}><Icon icon={Upload04Icon} size={18} />Choose photo or PDF</button>
            {sample && <button type="button" className="btn btn-quiet" onClick={trySample}>Try a sample report</button>}
            <button type="button" className="btn btn-quiet" onClick={() => { setRows([blank()]); setStage("check"); setNote(null); }}>Type values instead</button>
          </div>
          <input ref={fileInput} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-label="Report photo or PDF"
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; if (f.size > 15 * 1024 * 1024) { setNote("That file is very large. Try a photo under 15 MB."); return; } read(f); }} />
          {note && <p className="field-error" role="alert">{note}</p>}
        </>
      )}

      {stage === "reading" && (
        <div role="status" aria-live="polite">
          <h2 className="text-[22px]">Reading your report…</h2>
          <p className="text-whisper text-[15px] mt-1">On this phone. The first time takes a little longer while the reader downloads.</p>
          <div className="mt-4 h-2 rounded-full bg-canvas overflow-hidden"><div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${Math.max(6, Math.round(progress * 100))}%` }} /></div>
        </div>
      )}

      {stage === "check" && (
        <form action={submit} className="space-y-5">
          <div>
            <h2 className="text-[22px]">Check the values</h2>
            {note && <p className="text-[15px] mt-1" role="status">{note}</p>}
          </div>
          {preview && (
            <details className="rounded-[20px] border border-hairline p-3" open>
              <summary className="cursor-pointer min-h-11 flex items-center font-medium">Your report, to compare</summary>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="The report you chose" className="mt-2 w-full max-h-[420px] object-contain rounded-[12px] bg-canvas" />
            </details>
          )}
          <div className="max-w-[220px]">
            <label htmlFor="report_date" className="field-label">Date on the report</label>
            <input id="report_date" type="date" className="field" value={date} max={today()} onChange={(e) => setDate(e.target.value)} required />
          </div>

          <ul className="grid lg:grid-cols-2 gap-3">
            {rows.map((r) => {
              const n = (x: string) => (x.trim() === "" ? null : Number(x.replace(",", ".")));
              const check = r.value.trim() !== "" && looksMisread(r.test, Number(r.value.replace(",", ".")), n(r.ref_low), n(r.ref_high));
              const status = !check && r.value && (r.ref_low || r.ref_high) ? vsRange({ value: Number(r.value), ref_low: r.ref_low ? Number(r.ref_low) : null, ref_high: r.ref_high ? Number(r.ref_high) : null }) : null;
              return (
                <li key={r.key} className={`rounded-[20px] p-3 sm:p-4 ${check ? "bg-soon-soft ring-2 ring-soon/40" : "bg-canvas"}`}>
                  <div className="flex items-end gap-2">
                    <div className="flex-1 min-w-0">
                      <label className="sr-only" htmlFor={`t-${r.key}`}>Test</label>
                      <select id={`t-${r.key}`} className="field font-medium" value={r.test}
                        onChange={(e) => { const v = e.target.value as Row["test"]; set(r.key, { test: v, unit: v === "other" ? r.unit : r.unit || TESTS[v].unit }); }}>
                        {(Object.keys(GROUP_LABELS) as LabGroup[]).map((g) => (
                          <optgroup key={g} label={GROUP_LABELS[g]}>
                            {TEST_KEYS.filter((k) => TESTS[k].group === g).map((k) => <option key={k} value={k}>{TESTS[k].label}</option>)}
                          </optgroup>
                        ))}
                        <option value="other">Other test…</option>
                      </select>
                    </div>
                    <button type="button" className="btn btn-quiet !px-3 shrink-0" aria-label={`Remove ${r.test === "other" ? r.name || "this row" : TESTS[r.test].label}`} onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}>
                      <Icon icon={Delete02Icon} size={18} />
                    </button>
                  </div>
                  {r.test === "other" && (
                    <input aria-label="Test name" className="field mt-2" placeholder="Test name" maxLength={60} value={r.name} onChange={(e) => set(r.key, { name: e.target.value })} />
                  )}
                  <div className="mt-2 grid grid-cols-[1fr_1fr_2.3fr] gap-2 items-end">
                    <div>
                      <label className="block text-[13px] text-whisper mb-1" htmlFor={`v-${r.key}`}>Value</label>
                      <input id={`v-${r.key}`} className="field tabular-nums !px-2" inputMode="decimal" value={r.value} onChange={(e) => set(r.key, { value: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-[13px] text-whisper mb-1" htmlFor={`u-${r.key}`}>Unit</label>
                      <input id={`u-${r.key}`} className="field !px-2" maxLength={20} value={r.unit} onChange={(e) => set(r.key, { unit: e.target.value })} />
                    </div>
                    <fieldset className="min-w-0">
                      <legend className="block text-[13px] text-whisper mb-1">Lab&apos;s range</legend>
                      <div className="flex items-center gap-1">
                        <input aria-label="Range from" className="field tabular-nums !px-2 text-center min-w-0" inputMode="decimal" value={r.ref_low} onChange={(e) => set(r.key, { ref_low: e.target.value })} />
                        <span aria-hidden="true">–</span>
                        <input aria-label="Range to" className="field tabular-nums !px-2 text-center min-w-0" inputMode="decimal" value={r.ref_high} onChange={(e) => set(r.key, { ref_high: e.target.value })} />
                      </div>
                    </fieldset>
                  </div>
                  {check && <p className="text-[14px] font-medium text-soon mt-2" role="note">Check this one against your report: a decimal point may have been missed.</p>}
                  {status && status !== "in" && <p className="text-[14px] text-soon mt-2">{status === "low" ? "Below" : "Above"} the lab&apos;s range on your report</p>}
                </li>
              );
            })}
          </ul>
          <button type="button" className="btn btn-quiet" onClick={() => setRows((rs) => [...rs, blank()])}><Icon icon={Add01Icon} size={18} />Add a value</button>

          <div className="rounded-[20px] border border-hairline p-4">
            <label className="flex items-start gap-3 cursor-pointer min-h-11">
              <input type="checkbox" className="mt-1 size-5 accent-[var(--pb-accent)]" checked={keep} onChange={(e) => setKeep(e.target.checked)} disabled={!file} />
              <span>
                <span className="font-medium">Also keep the original report, privately</span>
                <span className="block text-[14px] text-whisper">
                  {file ? "Off unless you tick it. If you do, the file is stored in a private space only you, and a doctor you share with, can open. You can delete it any time." : "Only for a photo or PDF you chose. Typed values are saved on their own."}
                </span>
              </span>
            </label>
          </div>

          {error && <p className="field-error" role="alert">{error}</p>}
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="btn btn-primary" disabled={pending || !rows.some((r) => r.value.trim())}>{pending ? "Saving…" : "Save these values"}</button>
            <button type="button" className="btn btn-quiet" onClick={() => { setRows([]); setFile(null); setKeep(false); setStage("pick"); }}>Start again</button>
          </div>
          <p className="text-[14px] text-whisper">Only the values you see here are saved. Careline doesn&apos;t interpret results: talk them through with your doctor.</p>
        </form>
      )}
    </div>
  );
}
