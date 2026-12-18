"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Cancel01Icon, CheckmarkCircle02Icon, ImageAdd02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/Icon";
import { track } from "@/lib/analytics";
import { submitSellerEnquiry, type SellerResult } from "../actions";

const CATS = [
  ["pain-relief", "Pain relief (heat, patches, belts)"],
  ["period-products", "Period products (cups, pads, underwear)"],
  ["devices", "Devices (TENS, wearables)"],
  ["wellness", "Wellness (teas, comfort, sleep)"],
  ["other", "Something else"],
] as const;

const MAX_PHOTOS = 4;

/** Shrink a photo in the browser: longest side 1600 px, JPEG, under ~900 KB. Keeps uploads fast and under the server limit. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  let out: Blob | null = null;
  for (const q of [0.85, 0.75, 0.62, 0.5]) {
    out = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", q));
    if (out && out.size <= 900_000) break;
  }
  if (!out) throw new Error("shrink");
  return out;
}

type Photo = { id: string; blob: Blob; url: string; name: string };

export function SellForm() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const photosRef = useRef<Photo[]>([]);
  useEffect(() => { photosRef.current = photos; }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  async function addPhotos(list: FileList | null) {
    if (!list?.length) return;
    setPhotoNote(null); setBusy(true);
    const room = MAX_PHOTOS - photos.length;
    const picked = [...list].slice(0, room);
    const added: Photo[] = [];
    for (const f of picked) {
      if (!f.type.startsWith("image/")) { setPhotoNote(`${f.name} isn't an image.`); continue; }
      try {
        const blob = await shrink(f);
        added.push({ id: crypto.randomUUID(), blob, url: URL.createObjectURL(blob), name: f.name });
      } catch { setPhotoNote(`${f.name} couldn't be read. Try a JPG or PNG.`); }
    }
    if (list.length > room) setPhotoNote(`Up to ${MAX_PHOTOS} photos. The extra ones weren't added.`);
    setPhotos((p) => [...p, ...added]); setBusy(false);
  }
  function removePhoto(id: string) {
    setPhotos((p) => { const gone = p.find((x) => x.id === id); if (gone) URL.revokeObjectURL(gone.url); return p.filter((x) => x.id !== id); });
  }

  const [state, action, pending] = useActionState<SellerResult, FormData>(submitSellerEnquiry, { ok: false });
  const done = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state.ok) { track("seller_enquiry_sent"); done.current?.focus(); } }, [state.ok]);
  const err = (f: string) => state.field === f ? <p id={`${f}-err`} className="field-error">{state.error}</p> : null;
  const inv = (f: string) => state.field === f ? { "aria-invalid": true, "aria-describedby": `${f}-err` } : {};

  if (state.ok) {
    return (
      <div ref={done} tabIndex={-1} role="status" className="pb-card p-8 sm:p-10 text-center outline-none">
        <span className="inline-grid place-items-center size-14 rounded-full bg-accent-soft text-accent"><Icon icon={CheckmarkCircle02Icon} size={28} /></span>
        <h2 className="text-[28px] mt-4">Thank you. We&apos;ve got it.</h2>
        <p className="text-whisper mt-2 max-w-md mx-auto">A person from Careline will reply by email within 5 working days with the next steps for verification and testing.</p>
        <Link href="/shop" className="btn btn-primary mt-7">Back to the shop</Link>
      </div>
    );
  }

  return (
    <form action={(fd) => { photos.forEach((p, i) => fd.append("photos", new File([p.blob], `${i}.jpg`, { type: "image/jpeg" }))); return action(fd); }}
      className="pb-card p-6 sm:p-9 space-y-5" noValidate>
      <h2 className="text-[24px]">Your details</h2>
      {/* honeypot: hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>Company site<input name="company_site" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        <div><label htmlFor="name" className="field-label">Your name</label><input id="name" name="name" className="field" autoComplete="name" required maxLength={80} {...inv("name")} />{err("name")}</div>
        <div><label htmlFor="company" className="field-label">Company or brand</label><input id="company" name="company" className="field" autoComplete="organization" required maxLength={120} {...inv("company")} />{err("company")}</div>
        <div><label htmlFor="email" className="field-label">Work email</label><input id="email" name="email" type="email" className="field" autoComplete="email" required maxLength={160} {...inv("email")} />{err("email")}</div>
        <div><label htmlFor="phone" className="field-label">Phone <span className="text-whisper font-normal">(optional)</span></label><input id="phone" name="phone" type="tel" className="field" autoComplete="tel" maxLength={20} {...inv("phone")} />{err("phone")}</div>
      </div>
      <div><label htmlFor="website" className="field-label">Website or store link <span className="text-whisper font-normal">(optional)</span></label><input id="website" name="website" type="url" inputMode="url" className="field" maxLength={200} placeholder="https://" {...inv("website")} />{err("website")}</div>

      <h2 className="text-[24px] pt-3">Your product</h2>
      <div><label htmlFor="category" className="field-label">What do you make?</label>
        <select id="category" name="category" className="field" defaultValue="" required {...inv("category")}>
          <option value="" disabled>Choose one</option>
          {CATS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>{err("category")}</div>
      <div><label htmlFor="product" className="field-label">Product name</label><input id="product" name="product" className="field" required maxLength={160} {...inv("product")} />{err("product")}</div>
      <div><label htmlFor="certifications" className="field-label">Certificates and licences <span className="text-whisper font-normal">(optional)</span></label>
        <input id="certifications" name="certifications" className="field" maxLength={300} aria-describedby="cert-hint" {...inv("certifications")} />
        <p id="cert-hint" className="field-hint mt-1">For example BIS, ISO 13485, CDSCO registration or lab reports.</p>{err("certifications")}</div>
      <div>
        <p id="photos-l" className="field-label">Product photos <span className="text-whisper font-normal">(optional, up to {MAX_PHOTOS})</span></p>
        <p className="field-hint mb-2">The product, its packaging and any certificate. They stay private to the Careline team.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" role="group" aria-labelledby="photos-l">
          {photos.map((p) => (
            <div key={p.id} className="relative aspect-square rounded-[18px] overflow-hidden bg-canvas border border-hairline">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local preview of the seller's own file */}
              <img src={p.url} alt={`Preview of ${p.name}`} className="size-full object-cover" />
              <button type="button" onClick={() => removePhoto(p.id)} aria-label={`Remove ${p.name}`}
                className="absolute top-1.5 right-1.5 grid place-items-center size-9 rounded-full bg-white/90 shadow"><Icon icon={Cancel01Icon} size={16} /></button>
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <label className={`aspect-square rounded-[18px] border-2 border-dashed border-hairline hover:border-accent/50 bg-canvas grid place-items-center text-center cursor-pointer transition-colors p-3 focus-within:ring-2 focus-within:ring-accent ${busy ? "opacity-60" : ""}`}>
              <span className="grid justify-items-center gap-1.5 text-[14px] text-whisper">
                <Icon icon={ImageAdd02Icon} size={26} />
                {busy ? "Preparing…" : photos.length ? "Add another" : "Add photos"}
              </span>
              <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple className="sr-only"
                aria-describedby={state.field === "photos" ? "photos-err" : undefined}
                onChange={(e) => { void addPhotos(e.target.files); e.target.value = ""; }} disabled={busy} />
            </label>
          )}
        </div>
        {photoNote && <p className="field-hint mt-2" role="status">{photoNote}</p>}
        {err("photos")}
      </div>

      <div><label htmlFor="message" className="field-label">Anything else <span className="text-whisper font-normal">(optional)</span></label><textarea id="message" name="message" className="field min-h-28" maxLength={1000} {...inv("message")} />{err("message")}</div>

      <label className="flex items-start gap-3 cursor-pointer">
        <input type="checkbox" name="agree" className="mt-1 size-5 accent-[var(--pb-accent)]" {...inv("agree")} />
        <span className="text-[15px]">I understand Careline verifies every seller and tests every product before listing, and may ask for samples and documents.</span>
      </label>
      {err("agree")}
      {state.error && !state.field && <p role="alert" className="field-error">{state.error}</p>}
      {state.error && state.field && <p role="alert" className="sr-only">{state.error}</p>}
      <button className="btn btn-primary w-full sm:w-auto" disabled={pending || busy}>{pending ? "Sending…" : "Send to Careline"}</button>
      <p className="text-[13px] text-whisper">We use these details only to reply about selling on Careline. See our <Link href="/privacy" className="pb-link">Privacy policy</Link> and <Link href="/terms" className="pb-link">Terms</Link>.</p>
    </form>
  );
}
