// Multilingual shopping assistant: public API. Rule-based, no AI, no network. Client-safe, no server imports.
import { parseRequest, type Req } from './parse';
import { recommend, toItem, matchedHints, type Item, type Opts, type Result } from './recommend';
import { buildReply, inr, whyPick } from './reply';
import { FAQS, FAQ_OPENERS, HELP, HELP_EXAMPLES, type Faq } from './faq';
import { compareRows, findPair, bestProduct, COMPARE_RE } from './lookup';

export { parseRequest, normalize, detectLang, parseBudget } from './parse';
export type { Req } from './parse';
export { recommend, toItem, matchedHints, shortName, type Item, type Result } from './recommend';
export { buildReply, inr, whyPick } from './reply';
export { EXAMPLES, LANG_LABEL } from './lexicon';

/** Natural = 3+ words, 2+ recognised ideas and a shopping intent (a product word or a budget). */
export const looksNatural = (req: Req) => req.wordCount >= 3 && req.concepts.length >= 2 && (req.groups.length > 0 || !!req.budget);

export function chips(req: Req): string[] {
  const out: string[] = [];
  if (req.budget) {
    const { min, max } = req.budget;
    out.push(Number.isFinite(max) && min > 0 ? `Budget ${inr(min)}-${inr(max)}` : Number.isFinite(max) ? `Budget up to ${inr(max)}` : `Budget ${inr(min)}+`);
  }
  if (req.groups.length) out.push(req.groups.join(' / '));
  if (req.occasion) out.push(req.occasion[0].toUpperCase() + req.occasion.slice(1));
  if (req.companion) out.push(req.companion === 'date' ? 'Date' : req.companion === 'family' ? 'For family' : 'With friends');
  if (req.deadlineDays != null) out.push(req.deadlineDays === 0 ? 'Needed today' : req.deadlineDays === 1 ? 'Needed tomorrow' : `Needed in ${req.deadlineDays} days`);
  if (req.wantsBest) out.push('Best rated');
  if (req.pref === 'cheap') out.push('Cheapest first');
  if (req.pref === 'premium') out.push('Premium');
  return out;
}

export type Understood =
  | { isNatural: false; req: Req }
  | { isNatural: true; req: Req; result: Result; reply: string; why: string[] };

/** catalog: Slim[] from /api/catalog (or Item[]). */
export function understand(text: string, catalog: (Item | Omit<Item, 'name'>)[], opts: Opts = {}): Understood {
  const req = parseRequest(text);
  if (!looksNatural(req)) return { isNatural: false, req };
  const items = catalog.map((c) => ('name' in c ? (c as Item) : toItem(c as never)));
  const result = recommend(req, items, opts);
  return { isNatural: true, req, result, reply: buildReply(req, result), why: result.items.map((p) => whyPick(req, p, matchedHints(req, p))) };
}

export { FAQS, HELP_EXAMPLES } from './faq';
export { compareRows, findPair, bestProduct } from './lookup';

// ---- "ask anything": one entry point for shopping sentences, store help, product look-up and comparisons ----------
export type Answer =
  | { kind: 'plain'; req: Req }
  | { kind: 'recommend'; req: Req; result: Result; reply: string; why: string[] }
  | { kind: 'faq'; req: Req; faq: Faq; reply: string }
  | { kind: 'compare'; req: Req; a: Item; b: Item; rows: ReturnType<typeof compareRows>; reply: string }
  | { kind: 'product'; req: Req; item: Item; reply: string }
  | { kind: 'help'; req: Req; reply: string; examples: string[] };

const faqScore = (tokens: string[], f: Faq) => {
  const strong = new Set(f.words.slice(0, 3));
  let s = 0;
  const seen = new Set<string>();
  for (const t of tokens) if (f.words.includes(t) && !seen.has(t)) { seen.add(t); s += strong.has(t) ? 2 : 1; }
  return s;
};

const lead = (lang: string, text: string) => { const o = FAQ_OPENERS[lang] ?? ''; return o ? `${o} ${text}` : text; };
const toItems = (catalog: (Item | Omit<Item, 'name'>)[]) => catalog.map((c) => ('name' in c ? (c as Item) : toItem(c as never)));

export function answer(text: string, catalog: (Item | Omit<Item, 'name'>)[]): Answer {
  const req = parseRequest(text);
  if (req.wordCount < 2) return { kind: 'plain', req };
  const items = toItems(catalog);

  // 1. comparison: "airdopes 141 vs airdopes 161"
  const pair = findPair(text, items);
  if (pair) {
    const [a, b] = pair;
    const better = a.rating === b.rating ? (a.price <= b.price ? a : b) : (a.rating > b.rating ? a : b);
    const reply = lead(req.lang, `${a.name} is ${inr(a.price)}, ${b.name} is ${inr(b.price)}. ${better.name} has the stronger score on rating and price in this catalog. Open either one for full details.`);
    return { kind: 'compare', req, a, b, rows: compareRows(a, b), reply };
  }

  // 2. a specific product by name: "airdopes 141 price"
  if (!req.budget && !COMPARE_RE.test(text)) {
    const p = /\b\d{2,4}\b/.test(req.norm) ? bestProduct(text, items) : null;
    if (p && /\d/.test(p.name)) return { kind: 'product', req, item: p, reply: lead(req.lang, `${p.name}: ${inr(p.price)}${p.discount ? ` (${Math.round(p.discount)}% off MRP ${inr(p.mrp)})` : ''}, ${p.rating} stars from ${p.reviews.toLocaleString('en-IN')} reviews.`) };
  }

  // 3. store help (no product or budget in the sentence)
  if (!req.groups.length && !req.budget) {
    let best: Faq | null = null, bs = 0;
    for (const f of FAQS) { const s = faqScore(req.tokens, f); if (s > bs) { bs = s; best = f; } }
    if (best && bs >= 2) {
      const text2 = req.lang === 'tanglish' ? best.tanglish : req.lang === 'hinglish' ? best.hinglish : undefined;
      return { kind: 'faq', req, faq: best, reply: text2 ? lead(req.lang, text2) : lead(req.lang, best.en) };
    }
  }

  // 4. shopping sentence
  if (looksNatural(req)) {
    const result = recommend(req, items);
    return { kind: 'recommend', req, result, reply: buildReply(req, result), why: result.items.map((p) => whyPick(req, p, matchedHints(req, p))) };
  }

  // 5. a sentence we do not understand: friendly help (normal search still runs on Enter)
  if (req.wordCount >= 4 && /\?|\b(what|how|why|when|can|does|do|is|are|kya|enna|epdi|eppadi|ela|yenu)\b/i.test(text)) {
    return { kind: 'help', req, reply: HELP[req.lang] || HELP.en, examples: HELP_EXAMPLES };
  }
  return { kind: 'plain', req };
}
