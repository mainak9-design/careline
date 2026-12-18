"use server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/data";
import { today } from "@/lib/dates";
import { isTestKey } from "@/lib/labs";

export type ReportResult = { ok: boolean; error?: string; field?: string };
const fail = (error: string, field?: string): ReportResult => ({ ok: false, error, field });

const MAX_BYTES = 4 * 1024 * 1024, MAX_ROWS = 60;

/** Trust the bytes, not the file name. */
function fileKind(b: Uint8Array): { ext: "jpg" | "png" | "webp" | "pdf"; type: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", type: "image/png" };
  if (String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return { ext: "webp", type: "image/webp" };
  if (String.fromCharCode(...b.slice(0, 5)) === "%PDF-") return { ext: "pdf", type: "application/pdf" };
  return null;
}

type Row = { test: string; name: string; value: string; unit: string; ref_low: string; ref_high: string };
const num = (s: string) => (s.trim() === "" ? null : Number(s.trim().replace(",", ".")));

/** Saves the values she checked. The original file is kept only if she ticked the consent box. */
export async function saveReport(_: ReportResult, fd: FormData): Promise<ReportResult> {
  const { supabase, user, profile } = await getSession();
  if (!supabase || !user) return fail("Please sign in again.");
  if (profile?.role !== "patient") return fail("Only patients can add reports.");

  const date = String(fd.get("report_date") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("Add the date on the report.", "report_date");
  if (date > today()) return fail("The report date can't be in the future.", "report_date");
  if (date < "2000-01-02") return fail("Check the report date.", "report_date");

  let rows: Row[];
  try { rows = JSON.parse(String(fd.get("rows") ?? "[]")); } catch { return fail("Something went wrong. Please try again."); }
  if (!Array.isArray(rows)) return fail("Something went wrong. Please try again.");
  rows = rows.filter((r) => r && String(r.value ?? "").trim() !== "");
  if (!rows.length) return fail("Add at least one value to save.", "rows");
  if (rows.length > MAX_ROWS) return fail(`Up to ${MAX_ROWS} values per report.`, "rows");

  const clean = [];
  for (const r of rows) {
    const test = String(r.test ?? "");
    const name = String(r.name ?? "").trim();
    if (test !== "other" && !isTestKey(test)) return fail("Choose a test for every row.", "rows");
    if (test === "other" && (name.length < 1 || name.length > 60)) return fail("Name every test you added by hand.", "rows");
    const value = num(String(r.value)), lo = num(String(r.ref_low ?? "")), hi = num(String(r.ref_high ?? ""));
    if (value === null || !Number.isFinite(value) || value < 0 || value >= 1e7) return fail(`Check the value for ${name || test}.`, "rows");
    if ((lo !== null && !Number.isFinite(lo)) || (hi !== null && !Number.isFinite(hi))) return fail("Ranges must be numbers, or left blank.", "rows");
    if (lo !== null && hi !== null && lo > hi) return fail("A range's first number must be the smaller one.", "rows");
    const unit = String(r.unit ?? "").trim().slice(0, 20);
    clean.push({ test, name: test === "other" ? name : "", value, unit, ref_low: lo, ref_high: hi, patient_id: user.id });
  }

  // The original, only with her consent.
  const keep = fd.get("keep") === "on";
  const file = fd.get("file");
  let upload: { bytes: Uint8Array; ext: string; type: string } | null = null;
  if (keep) {
    if (!(typeof file === "object" && file && "arrayBuffer" in file && file.size > 0)) return fail("Choose the report again to keep a copy, or untick the box.", "keep");
    if (file.size > MAX_BYTES) return fail("That file is over 4 MB. Untick the box to save just the values.", "keep");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const kind = fileKind(bytes);
    if (!kind) return fail("Only photos (JPG, PNG, WebP) or PDFs can be kept.", "keep");
    upload = { bytes, ...kind };
  }

  const id = crypto.randomUUID();
  const path = upload ? `${user.id}/${id}.${upload.ext}` : null;
  if (upload && path) {
    const { error } = await supabase.storage.from("lab-reports").upload(path, upload.bytes, { contentType: upload.type, upsert: false });
    if (error) return fail(/bucket|not found/i.test(error.message) ? "Keeping the file isn't switched on yet. Untick the box to save the values." : "The file didn't upload. Untick the box, or try again.", "keep");
  }
  const removeFile = async () => { if (path) await supabase.storage.from("lab-reports").remove([path]); };

  const { error: e1 } = await supabase.from("lab_reports").insert({ id, patient_id: user.id, report_date: date, file_path: path });
  if (e1) { await removeFile(); return fail(/relation|schema cache/i.test(e1.message) ? "Reports aren't switched on yet (database update pending)." : "We couldn't save this. Check your connection and retry."); }
  const { error: e2 } = await supabase.from("lab_results").insert(clean.map((c) => ({ ...c, report_id: id })));
  if (e2) {
    await supabase.from("lab_reports").delete().eq("id", id);
    await removeFile();
    return fail("We couldn't save these values. Please try again.");
  }
  revalidatePath("/patient", "layout");
  return { ok: true };
}

export async function deleteReport(id: string): Promise<ReportResult> {
  const { supabase, user } = await getSession();
  if (!supabase || !user) return fail("Please sign in again.");
  const { data } = await supabase.from("lab_reports").select("file_path").eq("id", id).eq("patient_id", user.id).maybeSingle();
  if (!data) return fail("That report wasn't found.");
  if (data.file_path) await supabase.storage.from("lab-reports").remove([data.file_path]);
  const { error } = await supabase.from("lab_reports").delete().eq("id", id).eq("patient_id", user.id);
  if (error) return fail("We couldn't delete this report.");
  revalidatePath("/patient", "layout");
  return { ok: true };
}
