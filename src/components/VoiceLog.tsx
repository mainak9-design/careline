"use client";
import { useRef, useState } from "react";
import { Mic01Icon, StopIcon } from "@hugeicons/core-free-icons";
import { track } from "@/lib/analytics";
import { heardSummary, parseSpeech, type Heard } from "@/lib/voice";
import type { Metric } from "@/lib/types";
import { Icon } from "./Icon";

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

/**
 * "Say it": speech becomes text in the browser, fixed rules turn it into a draft log,
 * and the log sheet fills in for her to check. Nothing is saved until she taps Save.
 */
export function VoiceLog({ labels, onHeard }: { labels: Record<Metric, string>; onHeard: (h: Heard) => void }) {
  const [Ctor] = useState(recognizer);
  const [listening, setListening] = useState(false);
  const [live, setLive] = useState("");
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<{ text: string; summary: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<Rec | null>(null);
  const finalText = useRef("");

  function apply(text: string, kind: "speech" | "typed") {
    const h = parseSpeech(text);
    const summary = heardSummary(h, labels);
    setResult({ text, summary });
    if (summary) onHeard(h);
    track("voice_used", { kind, count: Object.keys(h.values).length });
  }

  function listen() {
    if (!Ctor) { setTyping(true); return; }
    setError(null); setResult(null); setLive(""); finalText.current = "";
    const r = new Ctor();
    r.lang = "en-IN"; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText.current += res[0].transcript + " "; else interim += res[0].transcript;
      }
      setLive((finalText.current + interim).trim());
    };
    r.onerror = (e) => {
      setError(e.error === "not-allowed" || e.error === "service-not-allowed" ? "The microphone is blocked. Allow it in your browser settings, or type instead."
        : e.error === "no-speech" ? "We didn't hear anything. Try again, a little closer to the phone." : "Voice isn't working right now. You can type instead.");
    };
    r.onend = () => {
      setListening(false);
      const text = finalText.current.trim();
      if (text) apply(text, "speech");
    };
    rec.current = r;
    try { r.start(); setListening(true); } catch { setError("Voice isn't available here. You can type instead."); }
  }

  return (
    <div className={`rounded-[20px] mb-5 ${listening || typing || result || error ? "bg-accent-soft p-4" : ""}`}>
      <div className="flex flex-wrap items-center gap-3">
        {listening ? (
          <button type="button" className="btn btn-primary" onClick={() => rec.current?.stop()}>
            <span className="relative flex size-3"><span className="absolute inline-flex h-full w-full rounded-full bg-white/70 motion-safe:animate-ping" /><span className="relative inline-flex size-3 rounded-full bg-white" /></span>
            <Icon icon={StopIcon} size={18} />Done talking
          </button>
        ) : (
          <button type="button" className="btn btn-quiet" onClick={listen}><span className="text-accent"><Icon icon={Mic01Icon} size={18} /></span>{Ctor ? "Say it instead" : "Type it in one line"}</button>
        )}
        {Ctor && !listening && !typing && (
          <button type="button" className="pb-link text-[15px] min-h-11" onClick={() => setTyping(true)}>or type it</button>
        )}
      </div>

      <p className="text-[14px] text-whisper mt-2" aria-live="polite">
        {listening ? (live ? `“${live}”` : "Listening… e.g. “pain seven, heavy flow, two clots, tired, painkiller helped a bit”")
          : typing || result ? "Say or type how you feel. We fill in the pebbles; you check, then save." : null}
      </p>

      {typing && !listening && (
        <div className="mt-3 flex gap-2">
          <label htmlFor="voice-typed" className="sr-only">Describe today in one line</label>
          <input id="voice-typed" className="field" value={typed} maxLength={300} placeholder="pain 7, heavy flow, tired" onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (typed.trim()) apply(typed, "typed"); } }} />
          <button type="button" className="btn btn-quiet shrink-0" disabled={!typed.trim()} onClick={() => apply(typed, "typed")}>Fill in</button>
        </div>
      )}

      {result && (
        <p className="text-[15px] mt-3" role="status">
          {result.summary ? <><span className="font-medium">Filled in:</span> {result.summary}. Check below, then save.</>
            : <>We heard “{result.text}” but didn&apos;t catch a pebble. Try “pain seven, flow heavy, mood low”.</>}
        </p>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
      {Ctor && (listening || result) && <p className="text-[13px] text-whisper mt-2">Your browser turns speech into text; some browsers use their maker&apos;s online service for this. Careline keeps no recording.</p>}
    </div>
  );
}
