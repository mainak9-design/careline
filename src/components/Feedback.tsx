"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BubbleChatIcon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { sendFeedback } from "@/app/feedback-actions";
import { track } from "@/lib/analytics";
import { REASON_LABELS, REASONS_FOR, type Reason } from "@/lib/feedback";
import { Icon } from "./Icon";

type Role = "patient" | "doctor";
const ASKED_KEY = "careline-feedback-asked";

/** Five tap-sized stars. */
function Stars({ value, onPick, size = 40 }: { value: number; onPick: (n: number) => void; size?: number }) {
  const reduce = useReducedMotion();
  return (
    <div role="radiogroup" aria-label="Rating" className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => {
        const on = n <= value;
        return (
          <motion.button key={n} type="button" role="radio" aria-checked={n === value} aria-label={`${n} star${n > 1 ? "s" : ""}`}
            whileTap={reduce ? undefined : { scale: 0.85 }} onClick={() => onPick(n)}
            className="grid place-items-center min-h-12 min-w-12 rounded-full transition-colors">
            <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2.8l2.75 5.6 6.15.9-4.45 4.33 1.05 6.12L12 16.87l-5.5 2.88 1.05-6.12L3.1 9.3l6.15-.9z"
                fill={on ? "var(--pb-soon)" : "none"} stroke={on ? "var(--pb-soon)" : "var(--pb-whisper)"} strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </motion.button>
        );
      })}
    </div>
  );
}

/** The quick sheet: stars → (if under 5) chips → send. About three taps. Mounted fresh each time it opens. */
function FeedbackSheet({ role, demo, startRating, onClose }: { role: Role; demo: boolean; startRating: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const page = usePathname();
  const [rating, setRating] = useState(startRating);
  const [reasons, setReasons] = useState<Reason[]>([]);
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function send(r: number) {
    const res = demo ? { ok: true } as { ok: boolean; error?: string } : await sendFeedback({ rating: r, reasons, note, page });
    if (!res.ok) { setState("idle"); setError(res.error ?? "That didn't send. Please try again."); return; }
    try { localStorage.setItem(ASKED_KEY, "sent"); } catch {}
    track("feedback_sent", { role, count: r });
    setState("done");
    setTimeout(onClose, 1400);
  }

  function submit(r = rating) {
    if (!r) { setError("Tap a star first."); return; }
    setState("sending"); setError(null);
    void send(r);
  }

  function pick(n: number) {
    setRating(n); setError(null);
    if (n === 5) submit(5); // nothing got in the way: done in one tap
  }

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const toggle = (r: Reason) => setReasons((v) => (v.includes(r) ? v.filter((x) => x !== r) : [...v, r]));

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}
      aria-labelledby="fb-title"
      className="m-auto mb-0 sm:mb-auto w-full sm:max-w-md max-w-none rounded-t-[28px] sm:rounded-[28px] bg-surface text-ink p-0 backdrop:bg-ink/30 backdrop:backdrop-blur-[2px]">
      <div className="p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="flex items-start justify-between gap-4">
          <h2 id="fb-title" className="text-[22px]">{state === "done" ? "Thank you" : role === "doctor" ? "How's Careline for your follow-ups?" : "How's Careline for you?"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid place-items-center min-h-11 min-w-11 -mr-2 -mt-2 rounded-full text-whisper hover:text-ink"><Icon icon={Cancel01Icon} size={20} /></button>
        </div>

        {state === "done" ? (
          <p className="text-whisper mt-2" role="status">{rating === 5 ? "Glad it's working for you." : "That helps us fix the right things first."}</p>
        ) : (
          <>
            <div className="mt-3"><Stars value={rating} onPick={pick} /></div>
            <AnimatePresence initial={false}>
              {rating > 0 && rating < 5 && (
                <motion.div key="why" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                  <fieldset className="mt-5">
                    <legend className="field-label">What got in the way?</legend>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {REASONS_FOR[role].map((r) => {
                        const on = reasons.includes(r);
                        return (
                          <button key={r} type="button" aria-pressed={on} onClick={() => toggle(r)}
                            className={`min-h-11 px-4 rounded-full border text-[15px] transition-colors ${on ? "bg-accent text-white border-accent" : "bg-surface border-hairline hover:border-[#d6d0c9]"}`}>
                            {REASON_LABELS[r]}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                  {noteOpen ? (
                    <div className="mt-4">
                      <label htmlFor="fb-note" className="sr-only">Note</label>
                      <textarea id="fb-note" className="field min-h-20" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)}
                        placeholder="Anything else? Please don't include health details." autoFocus />
                    </div>
                  ) : (
                    <button type="button" className="pb-link mt-3 min-h-11 text-[15px]" onClick={() => setNoteOpen(true)}>Add a note</button>
                  )}
                  <button type="button" className="btn btn-primary w-full mt-4" disabled={state === "sending"} onClick={() => submit()}>
                    {state === "sending" ? "Sending…" : "Send"}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            {state === "sending" && rating === 5 && <p className="text-whisper mt-3" role="status">Sending…</p>}
            {error && <p role="alert" className="field-error">{error}</p>}
          </>
        )}
      </div>
    </dialog>
  );
}

/** Header button: opens the sheet over whatever page she is on. */
export function FeedbackButton({ role, demo = false }: { role: Role; demo?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-quiet !min-h-11 !min-w-11 !px-0 text-[15px]" aria-label="Send feedback" title="Send feedback">
        <Icon icon={BubbleChatIcon} size={18} />
      </button>
      {open && <FeedbackSheet role={role} demo={demo} startRating={0} onClose={() => setOpen(false)} />}
    </>
  );
}

/** One-time "Quick question?" card on her home after the 5th log. Gone for good once dismissed or sent. */
export function FeedbackPrompt({ logCount, demo = false }: { logCount: number; demo?: boolean }) {
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(0);
  const [thanks, setThanks] = useState(false);
  const page = usePathname();
  useEffect(() => {
    if (logCount < 5) return;
    let asked: string | null = null;
    try { asked = localStorage.getItem(ASKED_KEY); } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!asked || demo) setShow(true);
  }, [logCount, demo]);
  if (!show) return null;
  if (thanks) return <p role="status" className="pb-card p-5 sm:p-6 text-center">Thank you. Glad it&apos;s working for you.</p>;
  async function five() {
    setThanks(true);
    try { if (!demo) localStorage.setItem(ASKED_KEY, "sent"); } catch {}
    track("feedback_sent", { role: "patient", count: 5 });
    if (!demo) await sendFeedback({ rating: 5, reasons: [], note: "", page });
  }
  const dismiss = () => { try { if (!demo) localStorage.setItem(ASKED_KEY, "dismissed"); } catch {} setShow(false); };
  return (
    <div className="pb-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
      <div className="flex-1">
        <h2 className="text-[19px]">Quick question?</h2>
        <p className="text-whisper text-[15px]">How&apos;s Careline for you so far? One tap.</p>
      </div>
      <Stars value={0} size={32} onPick={(n) => { if (n === 5) { void five(); return; } setStart(n); setOpen(true); }} />
      <button type="button" onClick={dismiss} className="text-whisper text-[14px] min-h-11 self-start sm:self-center hover:text-ink">Not now</button>
      {open && <FeedbackSheet role="patient" demo={demo} startRating={start} onClose={() => { setOpen(false); setShow(false); try { if (!demo && !localStorage.getItem(ASKED_KEY)) localStorage.setItem(ASKED_KEY, "dismissed"); } catch {} }} />}
    </div>
  );
}
