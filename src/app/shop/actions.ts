"use server";
import { adminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const MAX_PHOTOS = 4, MAX_BYTES = 1024 * 1024;

/** Trust the bytes, not the file name: JPEG, PNG or WebP only. */
function imageKind(b: Uint8Array): { ext: "jpg" | "png" | "webp"; type: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", type: "image/png" };
  if (String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return { ext: "webp", type: "image/webp" };
  return null;
}

export type SellerResult = { ok: boolean; error?: string; field?: string };

const CATEGORIES = ["pain-relief", "period-products", "devices", "wellness", "other"] as const;
const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const fail = (error: string, field?: string): SellerResult => ({ ok: false, error, field });

/** "Sell with Careline": saved privately to Supabase (seller_enquiries). Read it in the dashboard. */
export async function submitSellerEnquiry(_: SellerResult, fd: FormData): Promise<SellerResult> {
  if (s(fd, "company_site")) return { ok: true }; // honeypot: bots fill hidden fields; pretend success
  const v = {
    name: s(fd, "name"), company: s(fd, "company"), email: s(fd, "email").toLowerCase(), phone: s(fd, "phone"),
    website: s(fd, "website"), category: s(fd, "category"), product: s(fd, "product"),
    certifications: s(fd, "certifications"), message: s(fd, "message"),
  };
  if (v.name.length < 2 || v.name.length > 80) return fail("Please add your name.", "name");
  if (v.company.length < 2 || v.company.length > 120) return fail("Please add your company or brand name.", "company");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email) || v.email.length > 160) return fail("Please check your email address.", "email");
  if (v.phone && !/^[+\d][\d\s-]{6,19}$/.test(v.phone)) return fail("Please check the phone number, or leave it blank.", "phone");
  if (v.website.length > 200) return fail("That link is too long.", "website");
  if (!CATEGORIES.includes(v.category as (typeof CATEGORIES)[number])) return fail("Please choose what you make.", "category");
  if (v.product.length < 2 || v.product.length > 160) return fail("Please name the product.", "product");
  if (v.certifications.length > 300) return fail("Please keep certifications under 300 characters.", "certifications");
  if (v.message.length > 1000) return fail("Please keep the message under 1000 characters.", "message");
  if (fd.get("agree") !== "on") return fail("Please confirm you're happy for us to verify and test before listing.", "agree");

  // Photos: checked here, stored in a private bucket by the server (the browser never gets storage rights).
  const files = fd.getAll("photos").filter((f): f is File => typeof f === "object" && f !== null && "arrayBuffer" in f && (f as File).size > 0);
  if (files.length > MAX_PHOTOS) return fail(`Please add up to ${MAX_PHOTOS} photos.`, "photos");
  const photos: { bytes: Uint8Array; ext: string; type: string }[] = [];
  for (const f of files) {
    if (f.size > MAX_BYTES) return fail("One photo is too large. Please try a smaller one.", "photos");
    const bytes = new Uint8Array(await f.arrayBuffer());
    const kind = imageKind(bytes);
    if (!kind) return fail("Photos must be JPG, PNG or WebP images.", "photos");
    photos.push({ bytes, ...kind });
  }
  const admin = photos.length ? adminClient() : null;
  if (photos.length && !admin) return fail("Photo upload isn't available right now. Remove the photos to send, or try later.", "photos");
  const folder = crypto.randomUUID();
  const paths: string[] = [];
  const cleanup = async () => { if (admin && paths.length) await admin.storage.from("seller-uploads").remove(paths); };
  for (const [i, ph] of photos.entries()) {
    const path = `enquiries/${folder}/${i}.${ph.ext}`;
    const { error: upErr } = await admin!.storage.from("seller-uploads").upload(path, ph.bytes, { contentType: ph.type, upsert: false });
    if (upErr) {
      await cleanup();
      return fail(/bucket/i.test(upErr.message) ? "Photo upload isn't switched on yet. Remove the photos to send now." : "A photo didn't upload. Please try again.", "photos");
    }
    paths.push(path);
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("seller_enquiry_submit", {
    p_name: v.name, p_company: v.company, p_email: v.email, p_phone: v.phone, p_website: v.website,
    p_category: v.category, p_product: v.product, p_certifications: v.certifications, p_message: v.message,
    ...(paths.length ? { p_images: paths } : {}),
  });
  if (error) await cleanup();
  if (error) {
    if (/too_many/.test(error.message)) return fail("We already have a few enquiries from this email today. We'll be in touch.");
    if (/busy/.test(error.message)) return fail("Lots of enquiries right now. Please try again in an hour.");
    if (/function|schema cache|does not exist/i.test(error.message)) return fail("The seller form isn't switched on yet. Please try again soon.");
    return fail("That didn't send. Please try again.");
  }
  return { ok: true };
}
