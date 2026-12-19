"use client";
import { useRef, useState } from "react";
import { Mic01Icon, StopIcon } from "@hugeicons/core-free-icons";
import { track } from "@/lib/analytics";
import { heardSummary, parseNumber, parseSpeech, type Heard } from "@/lib/voice";
import { isLang, LANGS, type Lang } from "@/lib/voice-lexicon";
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

const LANG_KEY = "careline-voice-lang";
function savedLang(): Lang {
  try { const v = localStorage.getItem(LANG_KEY); return isLang(v) ? v : "en"; } catch { return "en"; }
}

/** The browser's speech-to-text: one phrase at a time, words shown as she speaks. */
function useSpeech() {
  const [Ctor] = useState(recognizer);
  const [listening, setListening] = useState(false);
  const [live, setLive] = useState("");
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Rec | null>(null);

  function start(code: string, langName: string, onText: (text: string) => void) {
    if (!Ctor) return;
    rec.current?.abort();
    setError(null); setLive("");
    let finalText = "";
    const r = new Ctor();
    r.lang = code; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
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
        : e.error === "language-not-supported" ? `This browser can't listen in ${langName} yet. Try Chrome, or type instead.`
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
const LABELS: Record<Metric, string> = { pain: "Pain", flow: "Flow", mood: "Mood", energy: "Energy" };

/**
 * "Say it", in English or an Indian language: speech (or a typed line) fills the log sheet.
 * A number she says sets that pebble; a feeling without a number is asked as a follow-up,
 * one pebble at a time (the sheet owns that queue, so a pebble she sets herself drops out of it);
 * words that match no reason go to her note. Nothing is saved until she taps Save.
 */
export function VoiceLog({ onHeard, asking, remaining, onAnswer, onSkip }: {
  onHeard: (h: Heard) => void;
  asking?: Metric;
  remaining: number;
  onAnswer: (m: Metric, n: number) => void;
  onSkip: () => void;
}) {
  const speech = useSpeech();
  const [lang, setLangState] = useState<Lang>(savedLang);
  const info = LANGS.find((l) => l.id === lang) ?? LANGS[0];
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState("");
  const [heard, setHeard] = useState<{ text: string; summary: string; note: string[]; empty: boolean } | null>(null);
  const [answered, setAnswered] = useState<string[]>([]);
  const [askMiss, setAskMiss] = useState<string | null>(null);

  function setLang(l: Lang) {
    setLangState(l);
    try { localStorage.setItem(LANG_KEY, l); } catch { /* private mode: fine */ }
  }

  function apply(text: string, kind: "speech" | "typed") {
    const h = parseSpeech(text, lang);
    const summary = heardSummary(h, LABELS);
    const empty = !summary && !h.ask.length && !h.note.length;
    setHeard({ text, summary, note: h.note, empty });
    setAnswered([]); setAskMiss(null);
    if (!empty) onHeard(h);
    track("voice_used", { kind: `${kind}-${lang}`, count: Object.keys(h.values).length + h.ask.length });
  }

  function answer(m: Metric, n: number) {
    onAnswer(m, n);
    setAnswered((a) => [...a, `${LABELS[m]} ${n}`]);
    setAskMiss(null);
  }

  function sayNumber(m: Metric) {
    speech.start(info.code, info.name, (text) => {
      const n = parseNumber(text, lang);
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
                onClick={busy ? speech.stop : () => speech.start(info.code, info.name, (t) => apply(t, "speech"))} />
            ) : (
              <button type="button" className="btn btn-quiet" onClick={() => setTyping(true)}>Type it in one line</button>
            )}
            <label htmlFor="voice-lang" className="sr-only">Language you speak in</label>
            <select id="voice-lang" value={lang} disabled={busy} onChange={(e) => { if (isLang(e.target.value)) setLang(e.target.value); }}
              className="min-h-11 rounded-full border border-hairline bg-surface pl-4 pr-8 text-[15px]">
              {LANGS.map((l) => <option key={l.id} value={l.id} lang={l.code}>{l.name}</option>)}
            </select>
            {speech.supported && !busy && !typing && (
              <button type="button" className="pb-link text-[15px] min-h-11" onClick={() => setTyping(true)}>or type it</button>
            )}
          </div>

          <p className="text-[14px] text-whisper mt-2" aria-live="polite">
            {busy ? (speech.live ? `“${speech.live}”` : <>Listening… e.g. “<span lang={info.code}>{info.example}</span>”</>)
              : typing && !heard ? "Say or type how you feel. Give a number if you can; if not, we'll ask." : null}
          </p>

          {typing && !busy && (
            <div className="mt-3 flex gap-2">
              <label htmlFor="voice-typed" className="sr-only">Describe today in one line</label>
              <input id="voice-typed" className="field" lang={info.code} value={typed} maxLength={300} placeholder={info.example} onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (typed.trim()) apply(typed, "typed"); } }} />
              <button type="button" className="btn btn-quiet shrink-0" disabled={!typed.trim()} onClick={() => apply(typed, "typed")}>Fill in</button>
            </div>
          )}
        </>
      )}

      {heard && (
        <div className="text-[15px] mt-3 space-y-1.5" role="status">
          {heard.empty ? (
            <p>We heard “{heard.text}” but couldn&apos;t match it. Try “<span lang={info.code}>{info.example}</span>”.</p>
          ) : (
            <>
              {(heard.summary || answered.length > 0) && (
                <p><span className="font-medium">Filled in:</span> {[heard.summary, ...answered].filter(Boolean).join(" · ")}</p>
              )}
              {heard.note.length > 0 && (
                <p><span className="font-medium">Added to your note:</span> “<span lang={info.code}>{heard.note.join("; ")}</span>”</p>
              )}
              {!asking && <p className="text-whisper">Check the pebbles below, then save.</p>}
            </>
          )}
        </div>
      )}

      {asking && (
        <div className="mt-4 rounded-[16px] bg-surface p-4" role="group" aria-labelledby="voice-q">
          <div className="flex items-start gap-2">
            <MetricPebble metric={asking} size={28} />
            <p id="voice-q" className="font-medium text-[17px] leading-snug">
              {QUESTION[asking]}
              {info.ask[asking] && <span lang={info.code} className="block text-[15px] font-normal text-whisper">{info.ask[asking]}</span>}
            </p>
            {remaining > 1 && <span className="ml-auto text-[13px] text-whisper shrink-0 pt-1">{remaining} to go</span>}
          </div>
          <p className="text-[14px] text-whisper mt-1">0 is {METRIC_META[asking].low.toLowerCase()}, 10 is {METRIC_META[asking].high.toLowerCase()}. Tap, say a number, or set the pebble below.</p>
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
            <button type="button" className="pb-link text-[15px] min-h-11" onClick={() => { setAskMiss(null); onSkip(); }}>Skip</button>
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
