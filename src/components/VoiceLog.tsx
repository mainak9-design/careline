"use client";
import { useRef, useState } from "react";
import { Mic01Icon, StopIcon } from "@hugeicons/core-free-icons";
import { track } from "@/lib/analytics";
import { heardSummary, parseNumber, parseSpeech, type Heard } from "@/lib/voice";
import type { Metric } from "@/lib/types";
import { Icon } from "./Icon";
import { MetricPebble, METRIC_META } from "./Pebble";

type Rec = {
  lang: string; interimResults: boolean; continuous: boolean; maxAlternatives: number;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
};
type RecCtor = new () => Rec;

function recognizer(): RecCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** The browser's speech-to-text: one phrase at a time, words shown as she speaks. */
function useSpeech() {
  const [Ctor] = useState(recognizer);
  const [listening, setListening] = useState(false);
  const [live, setLive] = useState("");
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Rec | null>(null);

  function start(onText: (text: string) => void) {
    if (!Ctor) return;
    rec.current?.abort();
    setError(null); setLive("");
    let finalText = "";
    const r = new Ctor();
    r.lang = "en-IN"; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += res[0].transcript + " "; else interim += res[0].transcript;
      }
      setLive((finalText + interim).trim());
    };
    r.onerror = (e) => {
      setError(e.error === "not-allowed" || e.error === "service-not-allowed" ? "The microphone is blocked. Allow it in your browser settings, or type instead."
        : e.error === "no-speech" ? "We didn't hear anything. Try again, a little closer to the phone."
        : e.error === "aborted" ? null : "Voice isn't working right now. You can type instead.");
    };
    r.onend = () => { setListening(false); if (finalText.trim()) onText(finalText.trim()); };
    rec.current = r;
    try { r.start(); setListening(true); } catch { setError("Voice isn't available here. You can type instead."); }
  }

  return { supported: !!Ctor, listening, live, error, start, stop: () => rec.current?.stop() };
}

/** Round mic in the accent colour: the icon is the label (named for screen readers). Pulses while listening. */
function MicButton({ listening, label, onClick }: { listening: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={listening} onClick={onClick}
      className="relative grid place-items-center size-14 shrink-0 rounded-full bg-accent text-white shadow-[0_6px_16px_-4px_rgba(122,46,92,.55)] transition-transform hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent">
      {listening && <span aria-hidden className="absolute inset-0 rounded-full bg-accent/40 motion-safe:animate-ping" />}
      <span className="relative"><Icon icon={listening ? StopIcon : Mic01Icon} size={26} /></span>
    </button>
  );
}

const QUESTION: Record<Metric, string> = {
  pain: "How strong is the pain?",
  flow: "How heavy is the flow?",
  mood: "How is your mood?",
  energy: "How is your energy?",
};

/**
 * "Say it": speech (or a typed line) fills the log sheet. A number she says sets that pebble;
 * a feeling without a number is asked as a follow-up, one pebble at a time; words that match
 * no reason go to her note. Nothing is saved until she taps Save.
 */
export function VoiceLog({ onHeard, onAnswer }: { onHeard: (h: Heard) => void; onAnswer: (m: Metric, n: number) => void }) {
  const speech = useSpeech();
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState("");
  const [heard, setHeard] = useState<{ text: string; summary: string; note: string[]; empty: boolean } | null>(null);
  const [queue, setQueue] = useState<Metric[]>([]);
  const [answered, setAnswered] = useState<string[]>([]);
  const [askMiss, setAskMiss] = useState<string | null>(null);
  const asking = queue[0];
  const labels = { pain: "Pain", flow: "Flow", mood: "Mood", energy: "Energy" } as Record<Metric, string>;

  function apply(text: string, kind: "speech" | "typed") {
    const h = parseSpeech(text);
    const summary = heardSummary(h, labels);
    const empty = !summary && !h.ask.length && !h.note.length;
    setHeard({ text, summary, note: h.note, empty });
    setAnswered([]); setAskMiss(null);
    setQueue(h.ask);
    if (!empty) onHeard(h);
    track("voice_used", { kind, count: Object.keys(h.values).length + h.ask.length });
  }

  function answer(m: Metric, n: number) {
    onAnswer(m, n);
    setAnswered((a) => [...a, `${labels[m]} ${n}`]);
    setAskMiss(null);
    setQueue((q) => q.slice(1));
  }

  function sayNumber(m: Metric) {
    speech.start((text) => {
      const n = parseNumber(text);
      if (n === null) setAskMiss(`We heard “${text}”. Say a number from 0 to 10, or tap one.`);
      else answer(m, n);
    });
  }

  const busy = speech.listening;

  return (
    <div className={`rounded-[20px] mb-5 ${busy || typing || heard || speech.error ? "bg-accent-soft p-4" : ""}`}>
      {!asking && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            {speech.supported ? (
              <MicButton listening={busy} label={busy ? "Done talking" : heard ? "Say it again" : "Say how you feel"}
                onClick={busy ? speech.stop : () => speech.start((t) => apply(t, "speech"))} />
            ) : (
              <button type="button" className="btn btn-quiet" onClick={() => setTyping(true)}>Type it in one line</button>
            )}
            {speech.supported && !busy && !typing && (
              <button type="button" className="pb-link text-[15px] min-h-11" onClick={() => setTyping(true)}>or type it</button>
            )}
          </div>

          <p className="text-[14px] text-whisper mt-2" aria-live="polite">
            {busy ? (speech.live ? `“${speech.live}”` : "Listening… e.g. “pain seven, heavy flow, two clots, tired, bloated”")
              : typing && !heard ? "Say or type how you feel. Give a number if you can (“pain seven”); if not, we'll ask." : null}
          </p>

          {typing && !busy && (
            <div className="mt-3 flex gap-2">
              <label htmlFor="voice-typed" className="sr-only">Describe today in one line</label>
              <input id="voice-typed" className="field" value={typed} maxLength={300} placeholder="pain 7, heavy flow, tired" onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (typed.trim()) apply(typed, "typed"); } }} />
              <button type="button" className="btn btn-quiet shrink-0" disabled={!typed.trim()} onClick={() => apply(typed, "typed")}>Fill in</button>
            </div>
          )}
        </>
      )}

      {heard && (
        <div className="text-[15px] mt-3 space-y-1.5" role="status">
          {heard.empty ? (
            <p>We heard “{heard.text}” but couldn&apos;t match it. Try “pain seven, heavy flow, tired”.</p>
          ) : (
            <>
              {(heard.summary || answered.length > 0) && (
                <p><span className="font-medium">Filled in:</span> {[heard.summary, ...answered].filter(Boolean).join(" · ")}</p>
              )}
              {heard.note.length > 0 && (
                <p><span className="font-medium">Added to your note:</span> “{heard.note.join("; ")}”</p>
              )}
              {!asking && <p className="text-whisper">Check below, then save.</p>}
            </>
          )}
        </div>
      )}

      {asking && (
        <div className="mt-4 rounded-[16px] bg-surface p-4" role="group" aria-labelledby="voice-q">
          <div className="flex items-center gap-2">
            <MetricPebble metric={asking} size={28} />
            <p id="voice-q" className="font-medium text-[17px]">{QUESTION[asking]}</p>
            {queue.length > 1 && <span className="ml-auto text-[13px] text-whisper shrink-0">{queue.length} to go</span>}
          </div>
          <p className="text-[14px] text-whisper mt-1">0 is {METRIC_META[asking].low.toLowerCase()}, 10 is {METRIC_META[asking].high.toLowerCase()}. Tap or say a number.</p>
          <div className="grid grid-cols-6 gap-2 mt-3">
            {Array.from({ length: 11 }, (_, n) => (
              <button key={n} type="button" aria-label={`${METRIC_META[asking].label} ${n}`} onClick={() => answer(asking, n)}
                className="min-h-11 rounded-full border border-hairline bg-surface text-[16px] font-medium tabular-nums hover:border-accent hover:bg-accent-soft">{n}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-3">
            {speech.supported && (
              <MicButton listening={busy} label={busy ? "Done talking" : "Say a number"} onClick={busy ? speech.stop : () => sayNumber(asking)} />
            )}
            <button type="button" className="pb-link text-[15px] min-h-11" onClick={() => { setAskMiss(null); setQueue((q) => q.slice(1)); }}>Skip</button>
          </div>
          {busy && speech.live && <p className="text-[14px] text-whisper mt-2">“{speech.live}”</p>}
          {askMiss && <p className="text-[14px] mt-2" role="alert">{askMiss}</p>}
        </div>
      )}

      {speech.error && <p className="field-error" role="alert">{speech.error}</p>}
      {speech.supported && (busy || heard) && <p className="text-[13px] text-whisper mt-3">Your browser turns speech into text; some browsers use their maker&apos;s online service for this. Careline keeps no recording.</p>}
    </div>
  );
}
