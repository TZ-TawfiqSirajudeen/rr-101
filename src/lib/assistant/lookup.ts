// Finds products by name ("airdopes 141", "wave sigma 3") and builds comparisons. PURE.
import type { Item } from './recommend';

const STOP = new Set(['boat', 'the', 'a', 'an', 'is', 'of', 'for', 'and', 'or', 'with', 'vs', 'versus', 'compare', 'comparison', 'difference',
  'between', 'to', 'me', 'show', 'tell', 'about', 'price', 'details', 'review', 'reviews', 'which', 'better', 'best', 'ya', 'illa', 'aur', 'ka', 'ki', 'mein']);
const toks = (s: string) => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter((t) => !STOP.has(t));

const ACCESSORY = /\b(cover|case|skin|cable|strap|adapter|charger|ear ?tips?|pouch|protector)\b/i;

/** ~0..1.3: how well the query fragment names this product. All query words must appear in the name; numbers must match. */
export function nameScore(query: string, p: Item): number {
  const q = toks(query);
  const name = toks(p.name);
  if (!q.length || !name.length) return 0;
  const nameSet = new Set(name);
  if (q.some((t) => /^\d+$/.test(t) && !nameSet.has(t))) return 0;
  const hit = q.filter((t) => nameSet.has(t)).length;
  if (!hit) return 0;
  const coverage = hit / q.length;
  const precision = name.filter((t) => q.includes(t)).length / name.length;
  const penalty = ACCESSORY.test(p.name) && !ACCESSORY.test(query) ? 0.5 : 0;
  return coverage + 0.3 * precision - penalty + Math.min(0.02, (p.reviews || 0) / 1e6);
}

/** Best product for a name fragment, or null. min 1.0 means every word of the fragment is in the product name. */
export function bestProduct(fragment: string, catalog: Item[], min = 1.0): Item | null {
  let best: Item | null = null;
  let bs = 0;
  for (const p of catalog) {
    const s = nameScore(fragment, p);
    if (s > bs) { bs = s; best = p; }
  }
  return best && bs >= min ? best : null;
}

export const COMPARE_RE = /\b(vs\.?|versus|compare|comparison|difference|differences|better)\b/i;

/** "airdopes 141 vs airdopes 161" -> two products. */
export function findPair(text: string, catalog: Item[]): [Item, Item] | null {
  if (!COMPARE_RE.test(text)) return null;
  const parts = text.split(/\b(?:vs\.?|versus|and|or|aur|illa|ya|&|,)\b/i).map((s) => s.trim()).filter(Boolean);
  const found: Item[] = [];
  for (const part of parts) {
    const p = bestProduct(part, catalog);
    if (p && !found.includes(p)) found.push(p);
  }
  return found.length >= 2 ? [found[0], found[1]] : null;
}

export const playbackHours = (p: Item): number | null => {
  const m = p.title.match(/(\d+)\s*(?:h|hrs?|hours?)\s*(?:of\s*)?(?:playback|battery|playtime|play time)/i) || p.title.match(/(\d+)\s*(?:h|hrs?|hours?)\b/i);
  return m ? Number(m[1]) : null;
};

export function compareRows(a: Item, b: Item): { label: string; a: string; b: string; winner: 'a' | 'b' | null }[] {
  const money = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
  const pa = playbackHours(a), pb = playbackHours(b);
  const win = (x: number | null, y: number | null, lowerBetter = false): 'a' | 'b' | null => (x == null || y == null || x === y ? null : (x < y) === lowerBetter ? 'a' : 'b');
  return [
    { label: 'Price', a: money(a.price), b: money(b.price), winner: win(a.price, b.price, true) },
    { label: 'MRP', a: money(a.mrp), b: money(b.mrp), winner: null },
    { label: 'Discount', a: a.discount ? `${Math.round(a.discount)}% off` : 'None', b: b.discount ? `${Math.round(b.discount)}% off` : 'None', winner: win(a.discount || 0, b.discount || 0) },
    { label: 'Rating', a: `${a.rating} (${a.reviews.toLocaleString('en-IN')})`, b: `${b.rating} (${b.reviews.toLocaleString('en-IN')})`, winner: win(a.rating, b.rating) },
    { label: 'Playback / battery', a: pa ? `${pa} hours` : 'See product page', b: pb ? `${pb} hours` : 'See product page', winner: win(pa, pb) },
    { label: 'Colours', a: String(a.colors), b: String(b.colors), winner: win(a.colors, b.colors) },
  ];
}
