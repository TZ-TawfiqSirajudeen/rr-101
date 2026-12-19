'use client';
// Header search box with the "Ask boAt" assistant. Plain words -> normal search (/search?q=). Sentences (budget,
// use-case or Tanglish/Hinglish words) -> assistant card with chips, up to 3 picks and a filtered collection link.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Slim } from '@/lib/types';
import { img } from '@/lib/format';
import { EXAMPLES, HELP_EXAMPLES, answer, chips, inr, type Answer, type Item } from '@/lib/assistant';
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

  const words = debounced.trim().split(/\s+/).filter(Boolean).length;
  useEffect(() => { if (words >= 2) loadCatalog(); }, [words]); // eslint-disable-line react-hooks/exhaustive-deps
  const ans: Answer | null = useMemo(() => (catalog && debounced.trim().length > 2 ? answer(debounced, catalog) : null), [catalog, debounced]);
  const submitted = useRef('');

  const go = (href: string) => { setOpen(false); stopSpeaking(); router.push(href); onNavigate?.(); };
  const search = (text: string) => go(`/search?q=${encodeURIComponent(text)}`);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = q.trim();
    if (!text) return;
    const nWords = text.split(/\s+/).length;
    if (nWords < 2) return search(text);
    setDebounced(text); loadCatalog(); setOpen(true);
    if (!catalog) { submitted.current = text; return; }
    const a = answer(text, catalog);
    if (a.kind === 'plain') search(text);
  };
  // Enter pressed before the catalog arrived: decide as soon as it does.
  useEffect(() => {
    if (!submitted.current || !ans) return;
    const text = submitted.current; submitted.current = '';
    if (ans.kind === 'plain') search(text);
  }, [ans]); // eslint-disable-line react-hooks/exhaustive-deps
  const pickExample = (t: string) => { setQ(t); setDebounced(t); setOpen(true); loadCatalog(); };

  const showCard = open && !!ans && ans.kind !== 'plain';
  const pending = open && !ans && words >= 2 && !catalog;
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

      {(showCard || pending || showExamples || voice.error) && (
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

          {pending && <p className="py-3 text-sm text-muted">Thinking...</p>}

          {showCard && ans && <AnswerCard ans={ans} q={q} voiceLang={voiceLang} go={go} search={search} />}

          <p className="mt-3 text-[11px] text-muted">Rule-based assistant: works offline, no AI or API key</p>
        </div>
      )}
    </div>
  );
}


export const PickList = ({ items, why, go }: { items: Item[]; why?: string[]; go: (h: string) => void }) => (
  <ul className="mt-3 space-y-2">
    {items.map((p, i) => (
      <li key={p.id}>
        <a href={`/products/${p.handle}`} onClick={(e) => { e.preventDefault(); go(`/products/${p.handle}`); }} className="flex gap-3 rounded-lg border border-line p-2 hover:border-ink">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img(p.image, 160)} alt={p.name} width={64} height={64} className="h-16 w-16 shrink-0 rounded-md bg-[#f5f5f5] object-contain" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{p.name}</span>
            <span className="block text-sm">
              <b>{inr(p.price)}</b>
              {p.mrp > p.price && <span className="ml-2 text-xs text-muted line-through">{inr(p.mrp)}</span>}
              {p.discount > 0 && <span className="ml-2 text-xs font-semibold text-[#159947]">{Math.round(p.discount)}% off</span>}
            </span>
            {why?.[i] && <span className="block text-[11px] leading-snug text-muted">Why: {why[i]}.</span>}
          </span>
        </a>
      </li>
    ))}
  </ul>
);

export function AnswerCard({ ans, q, voiceLang, go, search }: { ans: Answer; q: string; voiceLang: string; go: (h: string) => void; search: (t: string) => void }) {
  const speakBtn = (text: string) => (
    <button type="button" onClick={() => speak(text, voiceLang)} className="mt-1 text-xs font-semibold text-brand underline">Speak reply</button>
  );
  const literal = (
    <button type="button" onClick={() => search(q.trim())} className="mt-3 block w-full rounded-lg border border-line px-3 py-2 text-center text-xs font-semibold hover:border-ink">
      Search the store for &ldquo;{q.trim()}&rdquo;
    </button>
  );

  if (ans.kind === 'recommend') {
    const { req, result, reply, why } = ans;
    return (
      <div>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {chips(req).map((c) => <span key={c} className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium capitalize text-white">{c}</span>)}
        </div>
        <p className="text-sm leading-relaxed">{reply}</p>
        {speakBtn(reply)}
        <PickList items={result.items.length ? result.items : result.over} why={result.items.length ? why : undefined} go={go} />
        {(result.total > 0 || result.over.length > 0) && (
          <a href={result.filterUrl} onClick={(e) => { e.preventDefault(); go(result.filterUrl); }} className="mt-3 block rounded-lg bg-brand px-3 py-2.5 text-center text-sm font-semibold text-white">
            See all {result.total || result.over.length} matches
          </a>
        )}
        {literal}
      </div>
    );
  }

  if (ans.kind === 'faq') {
    return (
      <div>
        <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium text-white">{ans.faq.title}</span>
        <p className="mt-2 text-sm leading-relaxed">{ans.reply}</p>
        {speakBtn(ans.reply)}
        <a href={ans.faq.link} onClick={(e) => { e.preventDefault(); go(ans.faq.link); }} className="mt-3 block rounded-lg bg-brand px-3 py-2.5 text-center text-sm font-semibold text-white">{ans.faq.linkLabel}</a>
        {literal}
      </div>
    );
  }

  if (ans.kind === 'compare') {
    const { a, b, rows, reply } = ans;
    return (
      <div>
        <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium text-white">Compare</span>
        <p className="mt-2 text-sm leading-relaxed">{reply}</p>
        {speakBtn(reply)}
        <div className="mt-3 overflow-hidden rounded-lg border border-line text-xs">
          <div className="grid grid-cols-[84px_1fr_1fr] bg-[#f5f5f5] font-semibold">
            <span className="p-2" />
            {[a, b].map((p) => (
              <a key={p.id} href={`/products/${p.handle}`} onClick={(e) => { e.preventDefault(); go(`/products/${p.handle}`); }} className="p-2 underline">{p.name}</a>
            ))}
          </div>
          {rows.map((r) => (
            <div key={r.label} className="grid grid-cols-[84px_1fr_1fr] border-t border-line">
              <span className="p-2 text-muted">{r.label}</span>
              <span className={`p-2 ${r.winner === 'a' ? 'font-bold text-[#159947]' : ''}`}>{r.a}</span>
              <span className={`p-2 ${r.winner === 'b' ? 'font-bold text-[#159947]' : ''}`}>{r.b}</span>
            </div>
          ))}
        </div>
        {literal}
      </div>
    );
  }

  if (ans.kind === 'product') {
    return (
      <div>
        <p className="text-sm leading-relaxed">{ans.reply}</p>
        <PickList items={[ans.item]} go={go} />
        {literal}
      </div>
    );
  }

  // help
  if (ans.kind !== 'help') return null;
  return (
    <div>
      <p className="text-sm leading-relaxed">{ans.reply}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {HELP_EXAMPLES.map((t) => <span key={t} className="rounded-full border border-line px-3 py-1.5 text-xs">{t}</span>)}
      </div>
      {literal}
    </div>
  );
}
