'use client';
// Floating "boAt Bot": an electronics-robot button (bottom-right) that opens a dark chat panel. It runs the same
// rule-based, offline assistant as the header search (src/lib/assistant): shopping sentences, store help, compare, lookup.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Slim } from '@/lib/types';
import { EXAMPLES, answer, type Answer, type Item } from '@/lib/assistant';
import { AnswerCard, PickList } from '@/components/AssistantSearch';
import { VOICE_LANGS, stopSpeaking, useVoice } from '@/components/useVoice';

type Ai = { reply: string; picks: Item[] };
type Msg = { id: number; role: 'user'; text: string } | { id: number; role: 'bot'; text?: string; ans?: Answer; q?: string; ai?: Ai };

function Robot({ size = 56, talking = false }: { size?: number; talking?: boolean }) {
  const eyes = useRef<SVGGElement>(null);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const g = eyes.current; if (!g) return;
      const r = g.ownerSVGElement!.getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 400));
      const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 400));
      g.style.transform = `translate(${dx * 2.2}px, ${dy * 1.6}px)`;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="boAt Bot robot" className={`bot-svg ${talking ? 'bot-talk' : ''}`}>
      <defs>
        <linearGradient id="bh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b2b34" /><stop offset="1" stopColor="#101014" /></linearGradient>
        <radialGradient id="bg" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ff4242" /><stop offset="1" stopColor="#db1313" /></radialGradient>
      </defs>
      <line x1="32" y1="5" x2="32" y2="13" stroke="#55555f" strokeWidth="2" strokeLinecap="round" />
      <circle className="bot-led" cx="32" cy="4.5" r="3" fill="url(#bg)" />
      <rect x="4.5" y="23" width="8" height="14" rx="3.5" fill="#db1313" /><rect x="51.5" y="23" width="8" height="14" rx="3.5" fill="#db1313" />
      <rect x="10.5" y="12" width="43" height="36" rx="11" fill="url(#bh)" stroke="#3a3a45" strokeWidth="1.2" />
      <rect x="16" y="18" width="32" height="24" rx="8" fill="#050507" />
      <g ref={eyes} className="bot-eyes">
        <g className="bot-blink"><rect x="21" y="25" width="7" height="8" rx="3.2" fill="#ff3434" /><rect x="36" y="25" width="7" height="8" rx="3.2" fill="#ff3434" /></g>
        <rect x="22.5" y="26.2" width="2.2" height="2.6" rx="1" fill="#fff" opacity=".85" /><rect x="37.5" y="26.2" width="2.2" height="2.6" rx="1" fill="#fff" opacity=".85" />
      </g>
      <path className="bot-mouth" d="M26 37.5q6 3.2 12 0" fill="none" stroke="#ff3434" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="19" y="50" width="26" height="10" rx="5" fill="url(#bh)" stroke="#3a3a45" strokeWidth="1" />
      <circle cx="26" cy="55" r="1.5" fill="#ff3434" className="bot-led" /><circle cx="32" cy="55" r="1.5" fill="#55555f" /><circle cx="38" cy="55" r="1.5" fill="#55555f" />
    </svg>
  );
}

const STYLE = `
@keyframes bot-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes bot-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes bot-led{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes bot-ring{0%{box-shadow:0 0 0 0 rgba(219,19,19,.55)}100%{box-shadow:0 0 0 18px rgba(219,19,19,0)}}
@keyframes bot-pop{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}
@keyframes bot-dot{0%,80%,100%{opacity:.25}40%{opacity:1}}
@keyframes bot-mouth{0%,100%{d:path("M26 37.5q6 3.2 12 0")}50%{d:path("M26 37q6 6 12 0")}}
.bot-fab{animation:bot-float 3.2s ease-in-out infinite}
.bot-fab:hover,.bot-fab:focus-visible{animation-play-state:paused}
.bot-fab::after{content:"";position:absolute;inset:0;border-radius:9999px;animation:bot-ring 2.4s ease-out infinite;pointer-events:none}
.bot-blink{transform-box:fill-box;transform-origin:center;animation:bot-blink 4.6s infinite}
.bot-led{animation:bot-led 1.6s ease-in-out infinite}
.bot-eyes{transition:transform .12s ease-out}
.bot-talk .bot-mouth{animation:bot-mouth .45s ease-in-out infinite}
.bot-panel{animation:bot-pop .28s cubic-bezier(.2,.8,.2,1)}
.bot-dot{animation:bot-dot 1.2s infinite}
@media (prefers-reduced-motion:reduce){.bot-fab,.bot-fab::after,.bot-blink,.bot-led,.bot-panel,.bot-dot,.bot-talk .bot-mouth{animation:none!important}}
`;

let nextId = 1;
const nowMs = () => Date.now();

export default function RobotAssistant() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, role: 'bot', text: "Hi, I'm boAt Bot. Ask me anything: budgets in your own words (Tanglish, Hinglish and more), compare two products, or warranty, delivery and offers." }]);
  const [text, setText] = useState('');
  const [thinking, setThinking] = useState(false);
  const [voiceLang, setVoiceLang] = useState('en-IN');
  const [catalog, setCatalog] = useState<Slim[] | null>(null);
  const [aiReady, setAiReady] = useState(false); // server has a key
  const [aiOn, setAiOn] = useState(true); // user toggle
  const [aiUntil, setAiUntil] = useState(0); // ms timestamp: AI paused until then (server quota: 20 answers, then 20 min)
  const loading = useRef(false);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const loadCatalog = useCallback(async (): Promise<Slim[]> => {
    if (catalog) return catalog;
    if (loading.current) return [];
    loading.current = true;
    try { const d = await fetch('/api/catalog').then((r) => r.json()); const list = Array.isArray(d) ? d : []; setCatalog(list); return list; }
    catch { return []; } finally { loading.current = false; }
  }, [catalog]);

  useEffect(() => { const t = setTimeout(() => setTeaser(true), 4000); const h = setTimeout(() => setTeaser(false), 14000); return () => { clearTimeout(t); clearTimeout(h); }; }, []);
  useEffect(() => { try { const u = Number(localStorage.getItem('boat_ai_until')); if (u > nowMs()) setAiUntil(u); } catch { /* ignore */ } }, []); // eslint-disable-line react-hooks/set-state-in-effect
  useEffect(() => { if (open) { loadCatalog(); fetch('/api/assistant').then((r) => r.json()).then((d) => setAiReady(!!d?.enabled)).catch(() => setAiReady(false)); setTimeout(() => input.current?.focus(), 80); } else stopSpeaking(); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect
  useEffect(() => { scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' }); }, [msgs, thinking]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, []);

  const go = (href: string) => { stopSpeaking(); router.push(href); if (window.innerWidth < 768) setOpen(false); };
  const search = (t: string) => go(`/search?q=${encodeURIComponent(t)}`);

  const askAi = async (t: string): Promise<Ai | { wait: number } | null> => {
    try {
      const r = await fetch('/api/assistant', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: t }) });
      if (r.status === 429) {
        const d = await r.json().catch(() => ({}));
        const wait = Math.max(1, Number(d?.retry_after) || 1200);
        const until = nowMs() + wait * 1000;
        try { localStorage.setItem('boat_ai_until', String(until)); } catch { /* ignore */ }
        setAiUntil(until);
        return { wait };
      }
      if (!r.ok) return null;
      const d = await r.json();
      return typeof d?.reply === 'string' ? { reply: d.reply, picks: Array.isArray(d.picks) ? d.picks : [] } : null;
    } catch { return null; }
  };
  const waitMsg = (sec: number) => `AI answers are paused for now (limit of 20 AI answers reached). Please try again in about ${Math.max(1, Math.ceil(sec / 60))} min. The offline assistant still works.`;

  const send = async (raw: string, forceAi = false) => {
    const t = raw.trim().slice(0, 300);
    if (!t) return;
    setText('');
    if (!forceAi) setMsgs((m) => [...m, { id: nextId++, role: 'user', text: t }]);
    setThinking(true);
    const list = await loadCatalog();
    const ans = list.length ? answer(t, list) : null;
    // Rules answer what they understand (fast, offline). The AI takes anything the rules cannot, or when asked explicitly.
    const needsAi = forceAi || !ans || ans.kind === 'plain' || ans.kind === 'help';
    if (aiReady && aiOn && needsAi) {
      const left = aiUntil - nowMs();
      if (left > 0) {
        // locked: skip the network call; only explain it when the shopper asked for AI explicitly or rules have no answer
        if (forceAi) { setThinking(false); setMsgs((m) => [...m, { id: nextId++, role: 'bot', text: waitMsg(left / 1000) }]); return; }
      } else {
        const ai = await askAi(t);
        if (ai && 'reply' in ai) { setThinking(false); setMsgs((m) => [...m, { id: nextId++, role: 'bot', ai, q: t }]); return; }
        if (ai && 'wait' in ai) { setThinking(false); setMsgs((m) => [...m, { id: nextId++, role: 'bot', text: waitMsg(ai.wait) }]); return; }
      }
    }
    await new Promise((r) => setTimeout(r, 300)); // brief "typing" beat
    setThinking(false);
    if (!ans) setMsgs((m) => [...m, { id: nextId++, role: 'bot', text: "I couldn't load the catalog just now. Check your connection and try again." }]);
    else if (ans.kind === 'plain') setMsgs((m) => [...m, { id: nextId++, role: 'bot', text: `I didn't find a specific answer, so here is a normal store search for "${t}".`, q: t }]);
    else setMsgs((m) => [...m, { id: nextId++, role: 'bot', ans, q: t }]);
  };

  const voice = useVoice({ lang: voiceLang, onResult: (v) => { setText(v); send(v); } });
  const talking = thinking || voice.listening;

  return (
    <>
      <style>{STYLE}</style>
      {/* sits above the mobile bottom tab bar (62px) */}
      <div className="fixed bottom-[78px] right-3 z-[60] md:bottom-6 md:right-6">
        {!open && teaser && (
          <button type="button" onClick={() => setOpen(true)} className="absolute bottom-[72px] right-0 w-max max-w-[220px] rounded-2xl rounded-br-sm border border-white/10 bg-[#0b0b0f] px-3.5 py-2.5 text-left text-[13px] font-medium text-white shadow-2xl">
            Hi! Ask me anything: <span className="text-[#ff5a5a]">&ldquo;gym earbuds under 1500&rdquo;</span>
          </button>
        )}
        <button
          type="button"
          aria-label={open ? 'Close boAt Bot' : 'Ask boAt Bot'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="bot-fab relative flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-gradient-to-b from-[#1d1d24] to-black shadow-[0_8px_30px_rgba(219,19,19,.35)] transition-transform hover:scale-105 active:scale-95"
        >
          <Robot size={46} talking={talking} />
        </button>
      </div>

      {open && (
        <section
          role="dialog"
          aria-label="boAt Bot assistant"
          className="bot-panel fixed inset-x-2 bottom-[150px] top-16 z-[60] flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0f] text-white shadow-[0_20px_60px_rgba(0,0,0,.6),0_0_0_1px_rgba(219,19,19,.25)] md:inset-x-auto md:bottom-[104px] md:right-6 md:top-auto md:h-[min(620px,calc(100vh-140px))] md:w-[400px]"
        >
          <header className="flex items-center gap-3 border-b border-white/10 bg-gradient-to-b from-[#16161c] to-[#0b0b0f] px-4 py-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black ring-1 ring-white/15"><Robot size={32} talking={talking} /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold leading-tight">boAt Bot</span>
              <span className="flex items-center gap-1.5 text-[11px] text-white/60"><span className="h-1.5 w-1.5 rounded-full bg-[#2bd576]" />{aiReady && aiOn ? 'AI + offline rules' : 'Offline rules'}</span>
            </span>
            {aiReady && (
              <button type="button" role="switch" aria-checked={aiOn} aria-label="AI answers" onClick={() => setAiOn((v) => !v)} className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${aiOn ? 'border-brand bg-brand text-white' : 'border-white/20 text-white/60'}`}>AI {aiOn ? 'on' : 'off'}</button>
            )}
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </header>

          <div ref={scroller} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3" aria-live="polite">
            {msgs.map((m) => m.role === 'user' ? (
              <div key={m.id} className="flex justify-end"><p className="max-w-[85%] rounded-2xl rounded-br-sm bg-brand px-3.5 py-2 text-sm leading-snug text-white">{m.text}</p></div>
            ) : (
              <div key={m.id} className="flex gap-2">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black ring-1 ring-white/15"><Robot size={22} /></span>
                <div className="min-w-0 max-w-[88%]">
                  {m.text && (
                    <p className="rounded-2xl rounded-bl-sm bg-[#1a1a21] px-3.5 py-2 text-sm leading-snug text-white/90">{m.text}</p>
                  )}
                  {m.ans && <div className="rounded-2xl rounded-bl-sm bg-white p-3 text-ink"><AnswerCard ans={m.ans} q={m.q || ''} voiceLang={voiceLang} go={go} search={search} /></div>}
                  {m.ai && (
                    <div className="rounded-2xl rounded-bl-sm bg-white p-3 text-ink">
                      <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">AI answer</span>
                      <p className="mt-2 text-sm leading-relaxed">{m.ai.reply}</p>
                      {m.ai.picks.length > 0 && <PickList items={m.ai.picks} go={go} />}
                      <button type="button" onClick={() => search(m.q || '')} className="mt-3 block w-full rounded-lg border border-line px-3 py-2 text-center text-xs font-semibold hover:border-ink">Search the store for &ldquo;{m.q}&rdquo;</button>
                    </div>
                  )}
                  {m.ans && aiReady && aiOn && m.q && (
                    <button type="button" onClick={() => send(m.q!, true)} className="mt-1.5 text-[11px] font-semibold text-[#ff7a7a] underline">Ask AI about this</button>
                  )}
                  {m.q && !m.ans && !m.ai && (
                    <button type="button" onClick={() => search(m.q!)} className="mt-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black">Search the store</button>
                  )}
                </div>
              </div>
            ))}
            {thinking && (
              <div className="flex items-center gap-2 pl-9" aria-label="boAt Bot is typing">
                {[0, 1, 2].map((i) => <span key={i} className="bot-dot h-2 w-2 rounded-full bg-white/70" style={{ animationDelay: `${i * 0.18}s` }} />)}
              </div>
            )}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-2 pl-9">
                {EXAMPLES.slice(0, 6).map((ex) => (
                  <button key={ex.text} type="button" onClick={() => send(ex.text)} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-left text-xs text-white/85 hover:border-[#ff5a5a] hover:text-white">{ex.text}</button>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="border-t border-white/10 bg-[#0b0b0f] p-3">
            {voice.error && <p className="mb-2 text-xs text-[#ff7a7a]">{voice.error}</p>}
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#14141a] pl-4 pr-1.5 focus-within:border-[#ff5a5a]">
              <input
                ref={input}
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={300}
                aria-label="Message boAt Bot"
                placeholder="Ask in your own words..."
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-white/40"
              />
              {voice.supported && (
                <button type="button" aria-label={voice.listening ? 'Stop listening' : 'Speak'} onClick={() => { loadCatalog(); if (voice.listening) voice.stop(); else voice.start(); }} className={`rounded-full p-2 ${voice.listening ? 'bg-brand text-white' : 'text-white/70 hover:text-white'}`}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4" /></svg>
                </button>
              )}
              <button type="submit" aria-label="Send" disabled={!text.trim()} className="rounded-full bg-brand p-2.5 text-white disabled:opacity-40">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 14-7-5 14-2.5-5.5z" /></svg>
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-white/45">
              <span>{aiReady && aiOn ? 'AI-assisted, rules as fallback.' : 'Rule-based, offline.'} Delivery dates are sample data.</span>
              {voice.supported && (
                <select aria-label="Voice language" value={voiceLang} onChange={(e) => setVoiceLang(e.target.value)} className="rounded bg-[#14141a] px-1 py-0.5 text-white/70">
                  {VOICE_LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
                </select>
              )}
            </div>
          </form>
        </section>
      )}
    </>
  );
}
