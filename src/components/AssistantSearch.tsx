'use client';
// Header search box with the "Ask boAt" assistant. Plain words -> normal search (/search?q=). Sentences (budget,
// use-case or Tanglish/Hinglish words) -> assistant card with chips, up to 3 picks and a filtered collection link.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Slim } from '@/lib/types';
import { img } from '@/lib/format';
import { EXAMPLES, chips, inr, looksNatural, parseRequest, understand, type Understood } from '@/lib/assistant';
import { VOICE_LANGS, speak, stopSpeaking, useVoice } from './useVoice';

export default function AssistantSearch({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [catalog, setCatalog] = useState<Slim[] | null>(null);
  const [voiceLang, setVoiceLang] = useState('en-IN');
  const [debounced, setDebounced] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const loading = useRef(false);

  const loadCatalog = () => {
    if (catalog || loading.current) return;
    loading.current = true;
    fetch('/api/catalog').then((r) => r.json()).then((d: Slim[]) => setCatalog(Array.isArray(d) ? d : [])).catch(() => { loading.current = false; });
  };

  useEffect(() => { const t = setTimeout(() => setDebounced(q), 200); return () => clearTimeout(t); }, [q]);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  useEffect(() => () => stopSpeaking(), []);

  const voice = useVoice({
    lang: voiceLang,
    onResult: (text) => { setQ(text); setDebounced(text); setOpen(true); },
  });

  const natural = useMemo(() => (debounced.trim().length > 2 ? looksNatural(parseRequest(debounced)) : false), [debounced]);
  const out: Understood | null = useMemo(
    () => (natural && catalog ? understand(debounced, catalog) : null),
    [natural, catalog, debounced],
  );

  const go = (href: string) => { setOpen(false); stopSpeaking(); router.push(href); onNavigate?.(); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = q.trim();
    if (!text) return;
    if (looksNatural(parseRequest(text))) { setDebounced(text); loadCatalog(); setOpen(true); return; }
    go(`/search?q=${encodeURIComponent(text)}`);
  };
  const pickExample = (t: string) => { setQ(t); setDebounced(t); setOpen(true); loadCatalog(); };

  const showCard = open && natural;
  const showExamples = open && !q.trim();

  return (
    <div ref={box} className="relative w-full">
      <form onSubmit={submit} role="search" className="flex items-center rounded-lg border border-line bg-white focus-within:border-ink">
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => { setOpen(true); loadCatalog(); }}
          placeholder="Search for products, or ask in your own words"
          aria-label="Search"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none"
        />
        {q && (
          <button type="button" aria-label="Clear" onClick={() => { setQ(''); setDebounced(''); stopSpeaking(); }} className="px-2 text-lg leading-none text-muted">
            &times;
          </button>
        )}
        {voice.supported && (
          <button
            type="button"
            aria-label={voice.listening ? 'Stop listening' : 'Speak your search'}
            onClick={() => { loadCatalog(); if (voice.listening) voice.stop(); else voice.start(); }}
            className={`px-2 ${voice.listening ? 'text-brand' : 'text-ink'}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
            </svg>
          </button>
        )}
        <button type="submit" aria-label="Search" className="rounded-r-lg bg-boat-black px-3 py-2.5 text-white">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
        </button>
      </form>

      {(showCard || showExamples || voice.error) && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[80vh] min-w-[300px] overflow-auto rounded-xl border border-line bg-white p-3 text-left text-ink shadow-xl">
          {voice.error && <p className="mb-2 text-xs text-brand">{voice.error}</p>}

          {voice.supported && (
            <div className="mb-2 flex items-center gap-2 text-xs text-muted">
              <span>Voice language</span>
              <select value={voiceLang} onChange={(e) => setVoiceLang(e.target.value)} className="rounded border border-line bg-white px-1 py-0.5 text-ink">
                {VOICE_LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </div>
          )}

          {showExamples && (
            <div>
              <p className="mb-2 text-xs font-semibold">Ask in your own words</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLES.map((ex) => (
                  <button key={ex.text} type="button" onClick={() => pickExample(ex.text)} className="rounded-full border border-line px-3 py-1.5 text-left text-xs hover:border-ink">
                    {ex.text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showCard && !out && <p className="py-3 text-sm text-muted">Thinking...</p>}

          {showCard && out && out.isNatural && (
            <div>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {chips(out.req).map((c) => (
                  <span key={c} className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium capitalize text-white">{c}</span>
                ))}
              </div>
              <p className="text-sm leading-relaxed">{out.reply}</p>
              <button
                type="button"
                onClick={() => speak(out.reply, voiceLang)}
                className="mt-1 text-xs font-semibold text-brand underline"
              >
                Speak reply
              </button>

              <ul className="mt-3 space-y-2">
                {out.result.items.map((p, i) => (
                  <li key={p.id}>
                    <a href={`/products/${p.handle}`} onClick={(e) => { e.preventDefault(); go(`/products/${p.handle}`); }} className="flex gap-3 rounded-lg border border-line p-2 hover:border-ink">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img(p.image, 160)} alt={p.name} width={64} height={64} className="h-16 w-16 shrink-0 rounded-md bg-[#f5f5f5] object-contain" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{p.name}</span>
                        <span className="block text-sm">
                          <b>{inr(p.price)}</b>
                          {p.mrp > p.price && <span className="ml-2 text-xs text-muted line-through">{inr(p.mrp)}</span>}
                          {p.discount > 0 && <span className="ml-2 text-xs font-semibold text-brand">{Math.round(p.discount)}% off</span>}
                        </span>
                        {out.why[i] && <span className="block text-[11px] leading-snug text-muted">Why: {out.why[i]}.</span>}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              {!out.result.items.length && out.result.over.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {out.result.over.map((p) => (
                    <li key={p.id}>
                      <a href={`/products/${p.handle}`} onClick={(e) => { e.preventDefault(); go(`/products/${p.handle}`); }} className="flex items-center justify-between rounded-lg border border-line p-2 text-sm hover:border-ink">
                        <span className="truncate">{p.name}</span><b className="ml-2">{inr(p.price)}</b>
                      </a>
                    </li>
                  ))}
                </ul>
              )}

              {(out.result.total > 0 || out.result.over.length > 0) && (
                <a
                  href={out.result.filterUrl}
                  onClick={(e) => { e.preventDefault(); go(out.result.filterUrl); }}
                  className="mt-3 block rounded-lg bg-brand px-3 py-2.5 text-center text-sm font-semibold text-white"
                >
                  See all {out.result.total || out.result.over.length} matches
                </a>
              )}
            </div>
          )}

          <p className="mt-3 text-[11px] text-muted">Rule-based assistant, works offline</p>
        </div>
      )}
    </div>
  );
}
