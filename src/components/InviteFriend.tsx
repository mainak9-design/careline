"use client";
import { UserAdd01Icon, WhatsappIcon } from "@hugeicons/core-free-icons";
import { track } from "@/lib/analytics";
import { Icon } from "./Icon";

/** The friend invite never mentions her own symptoms, plan or doctor. */
function shareUrl() {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://careline-pink.vercel.app";
  const text = `I use Careline, a free 10-second symptom diary for gynaecologist follow-ups. Your doctor gets a one-screen summary. Try it: ${origin}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

function open() {
  track("friend_invited", { role: "patient" });
  window.open(shareUrl(), "_blank", "noopener,noreferrer");
}

/** Small link for the bottom of her home. */
export function InviteFriendLink() {
  return (
    <button type="button" onClick={open} className="pb-link inline-flex items-center gap-1.5 min-h-11 font-medium">
      <Icon icon={UserAdd01Icon} size={18} />Invite a friend on WhatsApp
    </button>
  );
}

/** Card for Sharing & data. */
export function InviteFriendCard() {
  return (
    <section aria-labelledby="friend-h" className="pb-card p-6 space-y-3">
      <h2 id="friend-h" className="text-[22px]">Invite a friend</h2>
      <p className="text-whisper">Know someone tracking symptoms for her gynaecologist? Send her Careline. The message says nothing about your health.</p>
      <button type="button" onClick={open} className="btn btn-primary"><Icon icon={WhatsappIcon} size={18} />Share on WhatsApp</button>
    </section>
  );
}
