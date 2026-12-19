// Turns a sentence in English / Tanglish / Hinglish / Manglish / Tenglish / Kanglish (or native script from speech
// recognition) into a structured request. Rule-based: no AI, no network. PURE: no imports except the word lists.

import {
  ASK, BEST, CHEAP, COMPANIONS, GROUPS, LANG_MARKERS, MIN_WORDS, NATIVE_NOUNS, OCCASIONS, PREMIUM, SCRIPT_LANG, SCRIPT_MAP,
  TODAY, TOMORROW, URGENT,
} from './lexicon';

const LANG_ORDER = ['tanglish', 'hinglish', 'manglish', 'tenglish', 'kanglish'];

// ---- tolerant word lookup: exact match, or one character off for words of 6+ letters ------------------------------
function makeLookup<V>(pairs: [string, V][]): (t: string) => V | undefined {
  const exact = new Map<string, V>();
  const near = new Map<string, V>();
  for (const [w0, v] of pairs) {
    const w = w0.toLowerCase();
    exact.set(w, v);
    if (w.length >= 6) {
      near.set(w, v);
      for (let i = 0; i < w.length; i++) near.set(w.slice(0, i) + w.slice(i + 1), v);
    }
  }
  return (t: string) => {
    if (exact.has(t)) return exact.get(t) as V;
    if (t.length < 5) return undefined;
    if (near.has(t)) return near.get(t) as V;
    for (let i = 0; i < t.length; i++) {
      const k = t.slice(0, i) + t.slice(i + 1);
      if (near.has(k)) return near.get(k) as V;
    }
    return undefined;
  };
}

const pairsOf = <V,>(list: string[], value: V): [string, V][] => list.map((w) => [w, value]);

const markerMap: Record<string, string[]> = {};
for (const [lang, words] of Object.entries(LANG_MARKERS)) for (const w of words) (markerMap[w] ||= []).push(lang);
const markerLookup = makeLookup(Object.entries(markerMap));

const groupLookup = makeLookup([
  ...Object.entries(GROUPS).flatMap(([g, aliases]) => pairsOf(aliases, g)),
  ...Object.entries(NATIVE_NOUNS),
]);
const occasionLookup = makeLookup(Object.entries(OCCASIONS).flatMap(([k, ws]) => pairsOf(ws, k)));
const companionLookup = makeLookup(Object.entries(COMPANIONS).flatMap(([k, ws]) => pairsOf(ws, k)));
const flag = (list: string[]) => makeLookup(pairsOf(list, true));
const isTomorrow = flag(TOMORROW), isToday = flag(TODAY), isUrgent = flag(URGENT), isBest = flag(BEST);
const isCheap = flag(CHEAP), isPremium = flag(PREMIUM), isAsk = flag(ASK);

// ---- text clean-up ------------------------------------------------------------------------------------------------
const EDGE = /^[^\p{L}\p{M}\p{N}₹]+|[^\p{L}\p{M}\p{N}]+$/gu;
const clean = (w: string) => w.replace(EDGE, '');

/** Lower-cases, separates digits from native script, and maps native-script words to Roman markers. */
export function normalize(text: unknown): string {
  let t = String(text ?? '').normalize('NFC').toLowerCase().slice(0, 500);
  t = t.replace(/(\d)(?=[^\u0000-\u007f])/g, '$1 ').replace(/([^\u0000-\u007f])(?=\d)/g, '$1 ');
  t = t.split(/\s+/).filter(Boolean).map((w) => SCRIPT_MAP[clean(w)] ?? w).join(' ');
  for (const [re, to] of PHRASES) t = t.replace(re, to);
  return t;
}

// Two-word product names written apart ("power bank", "smart watch") are joined so they match one group.
const PHRASES: [RegExp, string][] = [
  [/\bpower\s+banks?\b/g, 'powerbank'], [/\bsmart\s+watch(?:es)?\b/g, 'smartwatch'], [/\bneck\s+bands?\b/g, 'neckband'],
  [/\bsound\s+bars?\b/g, 'soundbar'], [/\bear\s+buds\b/g, 'earbuds'], [/\bear\s+phones?\b/g, 'earphones'], [/\bhead\s+phones?\b/g, 'headphones'],
  [/\bhome\s+theat(?:re|er)\b/g, 'soundbar'], [/\btrue\s+wireless\b/g, 'earbuds'], [/\bbluetooth\s+speakers?\b/g, 'speaker'],
];

export const tokenize = (s: string): string[] => s.split(/\s+/).map(clean).filter(Boolean);

// ---- language -----------------------------------------------------------------------------------------------------
export function detectLang(tokens: string[], raw = ''): { lang: string; hits: number } {
  const score: Record<string, number> = Object.fromEntries(LANG_ORDER.map((l) => [l, 0]));
  for (const t of tokens) for (const l of markerLookup(t) || []) score[l] += t.length <= 2 ? 0.5 : 1;
  let lang = 'en';
  let hits = 0;
  for (const l of LANG_ORDER) if (score[l] > hits) { hits = score[l]; lang = l; }
  if (hits >= 1) return { lang, hits };
  for (const [re, l] of SCRIPT_LANG) if (re.test(raw)) return { lang: l, hits: 0 };
  return { lang: 'en', hits: 0 };
}

// ---- budget -------------------------------------------------------------------------------------------------------
const MULT: Record<string, number> = { k: 1e3, thousand: 1e3, ayiram: 1e3, aayiram: 1e3, hazaar: 1e3, hazar: 1e3, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5 };
// The suffix (k, lakh...) must end at a word boundary, so "1500ku" is 1500 + "ku", not 1500k. (?!\d) stops partial numbers.
const NUM_RE = /(₹|rs\.?|inr)?\s*(\d{1,3}(?:,\d{2,3})+|\d+(?:\.\d+)?)(?!\d)\s*(?:(k|thousand|lakhs?|lacs?|ayiram|aayiram|hazaar|hazar)(?![a-z]))?/g;
const UNIT_AFTER = /^\s*(?:w|gb|tb|mb|mm|cm|hz|gsm|kg|g|ml|l|ltr|litres?|inch(?:es)?|hrs?|h|mah|v|mp|x|%|days?|din|dina|years?|yrs?|months?)(?![a-z])/;
const SCREEN_K = /^\s*(?:tv|monitor|display|camera|video|uhd|resolution|screen)/;
const MIN_RE = new RegExp(`\\b(?:${[...MIN_WORDS, 'at least'].join('|')})\\b`);
const RANGE_RE = /(\d[\d,]*(?:\.\d+)?)\s*(k)?(?![a-z])\s*(?:-|–|to|se)\s*(\d[\d,]*(?:\.\d+)?)\s*(k)?(?![a-z])/;
const amount = (s: string, k?: string) => parseFloat(s.replace(/,/g, '')) * (k ? 1000 : 1);

// Model numbers like "airdopes 141" or "rockerz 255" are not budgets.
const MODEL_BEFORE = /(?:airdopes|rockerz|bassheads|nirvana|stone|wave|storm|lunar|xtend|ultima|enigma|flash|blaze|aavante|partypal|immortal|trebel|mercury|ace|crest|primia|vertex)\s*$/;

export type Budget = { min: number; max: number; matched: string };
export function parseBudget(norm: string): Budget | null {
  const r = norm.match(RANGE_RE);
  if (r) {
    const lo = amount(r[1], r[2]), hi = amount(r[3], r[4]);
    if (lo >= 100 && hi > lo && hi <= 1e7) return { min: lo, max: hi, matched: r[0] };
  }
  for (const m of norm.matchAll(NUM_RE)) {
    const [full, cur, num, suf] = m;
    let v = parseFloat(num.replace(/,/g, ''));
    const after = norm.slice(m.index + full.length);
    if (suf) {
      v *= MULT[suf];
      if (suf === 'k' && parseFloat(num) <= 8 && SCREEN_K.test(after)) continue; // "4k tv" is a resolution
    } else if (!cur && UNIT_AFTER.test(after)) continue; // "65w", "28l", "16gb" are specs, not money
    if (!cur && !suf && MODEL_BEFORE.test(norm.slice(0, m.index))) continue; // "airdopes 141" is a model number
    // Tiny numbers are usually quantities ("2 shirts"), unless written as money ("5 rupees", "rs 50").
    const asMoney = !!cur || /^\s*(?:rupees?|rupay\w*|rupai|roopa\w*|rs\b|inr\b)/.test(after);
    if (v > 1e7 || v < (asMoney ? 1 : 100)) continue;
    const win = norm.slice(Math.max(0, m.index - 18), m.index + full.length + 18);
    return MIN_RE.test(win) ? { min: v, max: Infinity, matched: full } : { min: 0, max: v, matched: full };
  }
  return null;
}

// ---- deadline -----------------------------------------------------------------------------------------------------
function parseDeadline(tokens: string[], norm: string): number | null {
  const d = norm.match(/(\d+)\s*(?:days?|din|dina|divasam|rojulu|naal|naalil)/);
  if (d) return Number(d[1]);
  if (tokens.some(isTomorrow)) return 1;
  if (tokens.some(isToday)) return 0;
  if (tokens.some(isUrgent)) return 1;
  return null;
}

// ---- main ---------------------------------------------------------------------------------------------------------
export function parseRequest(text: unknown) {
  const raw = String(text ?? '');
  const norm = normalize(raw);
  const budget = parseBudget(norm);
  const rest = budget ? norm.replace(budget.matched, ' ') : norm;
  const tokens = tokenize(rest);
  const { lang, hits } = detectLang(tokens, raw);

  const groups: string[] = [];
  for (const t of tokens) {
    const g = groupLookup(t) ?? (t.length > 3 && t.endsWith('s') ? groupLookup(t.slice(0, -1)) : undefined);
    if (g && !groups.includes(g)) groups.push(g);
  }
  const occasion: string | null = tokens.map(occasionLookup).find(Boolean) || null;
  const companion: string | null = tokens.map(companionLookup).find(Boolean) || null;
  const deadlineDays = parseDeadline(tokens, norm);
  const pref: 'cheap' | 'premium' | null = tokens.some(isCheap) ? 'cheap' : tokens.some(isPremium) ? 'premium' : null;
  const wantsBest = tokens.some(isBest);
  const asks = tokens.some(isAsk);

  const concepts: string[] = [];
  if (budget) concepts.push('budget');
  if (groups.length) concepts.push('product');
  if (occasion) concepts.push('occasion');
  if (companion) concepts.push('companion');
  if (deadlineDays != null) concepts.push('deadline');
  if (pref) concepts.push('preference');
  if (wantsBest) concepts.push('best');
  if (asks) concepts.push('request');
  if (hits >= 2) concepts.push('language');

  return {
    raw, norm, tokens, lang, markerHits: hits, wordCount: norm.split(/\s+/).filter(Boolean).length,
    budget, groups, occasion, companion, deadlineDays, pref, wantsBest, asks, concepts,
  };
}

export type Req = ReturnType<typeof parseRequest>;
