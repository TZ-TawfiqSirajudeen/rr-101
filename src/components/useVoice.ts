'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

// Voice in / out with the browser's Web Speech API. No key, no server of ours. Recognition works in Chrome/Edge only
// and needs internet (audio goes to the browser vendor). Everything is guarded so SSR and other browsers never crash.

export const VOICE_LANGS = [
  { code: 'en-IN', label: 'English' },
  { code: 'ta-IN', label: 'Tamil' },
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'te-IN', label: 'Telugu' },
  { code: 'kn-IN', label: 'Kannada' },
  { code: 'ml-IN', label: 'Malayalam' },
];

const MESSAGES: Record<string, string> = {
  'not-allowed': 'Microphone is blocked. Allow it in the address bar.',
  'service-not-allowed': 'Speech service is blocked in this browser.',
  'no-speech': "Didn't hear anything. Try again.",
  'audio-capture': 'No microphone found.',
  network: 'Speech needs an internet connection.',
  'language-not-supported': 'This language is not supported by the browser.',
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}

export function speak(text: string, lang = 'en-IN') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(String(text).replace(/Rs\.\s?([\d,]+)\+?/g, '$1 rupees'));
  u.lang = lang;
  u.rate = 0.95;
  const voices = synth.getVoices();
  const v = voices.find((x) => x.lang === lang) || voices.find((x) => x.lang?.startsWith('en-IN')) || voices.find((x) => x.lang?.startsWith('en'));
  if (v) u.voice = v;
  synth.speak(u);
}

export function useVoice({ lang = 'en-IN', onResult }: { lang?: string; onResult?: (text: string, isFinal: boolean) => void } = {}) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const rec = useRef<any>(null);
  const cb = useRef(onResult);
  useEffect(() => { cb.current = onResult; });
  useEffect(() => {
    const w = window as any;
    setSupported(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => { try { rec.current?.abort(); } catch { /* ignore */ } };
  }, []);

  const start = useCallback(() => {
    const w = window as any;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) return;
    stopSpeaking();
    const r = new SR();
    r.lang = lang;
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    r.onstart = () => { setListening(true); setError(''); };
    r.onresult = (e: any) => {
      const results = Array.from(e.results as ArrayLike<any>);
      cb.current?.(results.map((x: any) => x[0].transcript).join(' ').trim(), results.some((x: any) => x.isFinal));
    };
    r.onerror = (e: any) => { setError(MESSAGES[e.error] || `Voice error: ${e.error}`); setListening(false); };
    r.onend = () => setListening(false);
    rec.current = r;
    try { r.start(); } catch { /* already started */ }
  }, [lang]);

  const stop = useCallback(() => { try { rec.current?.stop(); } catch { /* ignore */ } }, []);
  return { supported, listening, error, start, stop };
}
