// Picks and ranks boAt products for a parsed request. PURE: pass the catalog in, so the assistant can only ever
// recommend products that exist. Works on Slim items from /api/catalog (see toItem).
import type { Slim } from '../types';
import type { Req } from './parse';
import { CATEGORY_GROUP, GROUPS, GROUP_HANDLE, OCCASION_HINTS } from './lexicon';

export type Item = Slim & { name: string };
export type Deadline = { days: number; anyMeets: boolean; fastest: number | null };
export type Result = {
  items: Item[]; total: number; all: Item[]; over: Item[]; pool: Item[]; deadline: Deadline | null; filterUrl: string;
};
export type Opts = { limit?: number; defaultDeliveryDays?: number };

/** Short display name: part of the boAt title before the first "|". */
export const shortName = (title: string) => (title.split('|')[0] || title).replace(/^boat\s+/i, 'boAt ').replace(/\s+/g, ' ').trim();
export const toItem = (s: Slim): Item => ({ ...s, name: shortName(s.title) });

const cache = new WeakMap<Item, Set<string>>();
const addWords = (set: Set<string>, str: string) => {
  for (const w of String(str ?? '').toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) || []) {
    set.add(w);
    if (w.includes('-')) { set.add(w.replace(/-/g, '')); w.split('-').forEach((x) => set.add(x)); }
  }
};
function words(p: Item): Set<string> {
  let c = cache.get(p);
  if (c) return c;
  c = new Set<string>();
  addWords(c, `${p.title} ${p.category} ${(p.tags || []).filter((t) => t.length < 40).join(' ')}`);
  cache.set(p, c);
  return c;
}

export const groupOf = (p: Item): string | undefined => CATEGORY_GROUP[p.category];
const hasGroup = (p: Item, g: string) => {
  const own = groupOf(p);
  if (own) return own === g;
  return (GROUPS[g] || []).some((a) => words(p).has(a));
};
const hits = (list: string[], set: Set<string>) => list.reduce((n, w) => n + (set.has(w) ? 1 : 0), 0);
export const deliveryDays = (_p: Item, opts: Opts = {}) => opts.defaultDeliveryDays ?? 4;

/** The first use-case hint words found in the product (for the "why this pick" line). */
export const matchedHints = (req: Req, p: Item): string[] =>
  req.occasion ? (OCCASION_HINTS[req.occasion] || []).filter((w) => words(p).has(w)) : [];

export function recommend(req: Req, catalog: Item[], opts: Opts = {}): Result {
  const limit = opts.limit ?? 3;
  let pool = catalog.filter((p) => p.available !== false);
  if (req.groups.length) pool = pool.filter((p) => req.groups.some((g) => hasGroup(p, g)));

  const min = req.budget?.min ?? 0;
  const max = req.budget?.max ?? Infinity;
  const inBudget = pool.filter((p) => p.price >= min && p.price <= max);
  const maxPrice = Math.max(1, ...pool.map((p) => p.price));
  const d = req.deadlineDays;

  const score = (p: Item) => {
    const w = words(p);
    let s = (p.rating || 0) * 2 + Math.min(Math.log10((p.reviews || 0) + 1), 5) + (p.discount || 0) / 25;
    if (req.wantsBest) s += (p.rating || 0) * 1.5;
    if (req.occasion) s += Math.min(4, hits(OCCASION_HINTS[req.occasion] || [], w) * 1.5);
    if (req.companion === 'date') s += Math.min(2, hits(['smart', 'watch', 'premium', 'stylish'], w) * 0.75);
    if (req.pref === 'cheap') s += (1 - p.price / maxPrice) * 3;
    if (req.pref === 'premium') s += (p.price / maxPrice) * 3;
    if (Number.isFinite(max)) s += (p.price / max) * 1;
    return s;
  };
  const rank = (list: Item[]) => list.map((p) => ({ p, s: score(p) })).sort((a, b) => b.s - a.s).map((x) => x.p);

  let all = rank(inBudget);
  let over: Item[] = [];
  if (!all.length && req.budget && pool.length) {
    const target = Number.isFinite(max) ? max : min;
    over = [...pool].sort((a, b) => Math.abs(a.price - target) - Math.abs(b.price - target)).slice(0, 2);
  }

  let deadline: Deadline | null = null;
  if (d != null) {
    const base = all.length ? all : over;
    const meets = base.filter((p) => deliveryDays(p, opts) <= d);
    if (all.length) all = [...meets, ...all.filter((p) => !meets.includes(p))];
    deadline = { days: d, anyMeets: meets.length > 0, fastest: base.length ? Math.min(...base.map((p) => deliveryDays(p, opts))) : null };
  }

  const items = all.slice(0, limit);
  return { items, total: all.length, all, over, pool, deadline, filterUrl: buildUrl(req, items, over, pool) };
}

/** boAt collection link with our own query params: max, min, sort, use. */
export function buildUrl(req: Req, items: Item[], over: Item[], pool: Item[]): string {
  const src = items.length ? items : over.length ? over : pool;
  const cats = [...new Set(src.map((p) => p.category).filter(Boolean))];
  const handle = req.groups.length === 1 ? GROUP_HANDLE[req.groups[0]] : req.groups.length > 1 && cats.length === 1 ? cats[0] : null;
  const p = new URLSearchParams();
  if (req.budget) {
    if (Number.isFinite(req.budget.max)) p.set('max', String(req.budget.max));
    if (req.budget.min) p.set('min', String(req.budget.min));
  }
  if (req.occasion) p.set('use', req.occasion);
  p.set('sort', req.wantsBest ? 'rating' : req.pref === 'cheap' ? 'price-asc' : req.pref === 'premium' ? 'price-desc' : 'best-selling');
  if (!handle) return `/search?q=${encodeURIComponent(req.raw.slice(0, 80))}`;
  return `/collections/${handle}?${p}`;
}
