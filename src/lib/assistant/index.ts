// Multilingual shopping assistant: public API. Rule-based, no AI, no network. Client-safe, no server imports.
import { parseRequest, type Req } from './parse';
import { recommend, toItem, matchedHints, type Item, type Opts, type Result } from './recommend';
import { buildReply, inr, whyPick } from './reply';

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
