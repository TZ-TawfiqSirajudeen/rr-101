// Pure, client-safe listing filter/sort helpers.
import type { Slim } from './types';

export type SP = Record<string, string | string[] | undefined>;
export const PAGE_SIZE = 24;

export const SORTS: { value: string; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'best-selling', label: 'Best selling' },
  { value: 'title-ascending', label: 'Alphabetically, A-Z' },
  { value: 'title-descending', label: 'Alphabetically, Z-A' },
  { value: 'price-ascending', label: 'Price, low to high' },
  { value: 'price-descending', label: 'Price, high to low' },
  { value: 'created-descending', label: 'Date, new to old' },
  { value: 'created-ascending', label: 'Date, old to new' },
];

export const PRICE_BANDS: { value: string; label: string; min: number; max: number }[] = [
  { value: '0-1000', label: 'Under Rs.1000', min: 0, max: 999 },
  { value: '1000-2000', label: 'Rs.1000 - Rs.2000', min: 1000, max: 2000 },
  { value: '2000-3000', label: 'Rs.2000 - Rs.3000', min: 2000, max: 3000 },
  { value: '3000-5000', label: 'Rs.3000 - Rs.5000', min: 3000, max: 5000 },
  { value: '5000-', label: 'Above Rs.5000', min: 5000, max: Infinity },
];
export const RATINGS = [{ value: '4', label: '4 stars & above' }, { value: '3', label: '3 stars & above' }];
export const DISCOUNTS = [{ value: '50', label: '50% off or more' }, { value: '30', label: '30% off or more' }, { value: '10', label: '10% off or more' }];
export const COLOR_COUNTS = [{ value: '2', label: '2 or more colours' }, { value: '3', label: '3 or more colours' }, { value: '5', label: '5 or more colours' }];

export type Filters = {
  q: string; category: string; band: string; min: number | null; max: number | null; rating: number; avail: string;
  discount: number; colors: number; sort: string; use: string; page: number;
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
const num = (v: string) => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };

export function parseParams(sp: SP, fixedCategory = ''): Filters {
  const band = one(sp.price);
  const b = PRICE_BANDS.find(x => x.value === band);
  let min = num(one(sp.min)); let max = num(one(sp.max));
  if (b) { min = b.min; max = b.max === Infinity ? null : b.max; }
  const sort = one(sp.sort_by) || one(sp.sort);
  return {
    q: one(sp.q).trim(),
    category: fixedCategory && fixedCategory !== 'all' ? fixedCategory : one(sp.category),
    band: b ? b.value : '', min, max,
    rating: num(one(sp.rating)) ?? 0,
    avail: one(sp.avail),
    discount: num(one(sp.discount)) ?? 0,
    colors: num(one(sp.colors)) ?? 0,
    sort: SORTS.some(s => s.value === sort) ? sort : '',
    use: one(sp.use).trim(),
    page: Math.max(1, Math.floor(num(one(sp.page)) ?? 1)),
  };
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ');
const hay = (p: Slim) => norm(p.title + ' ' + p.category.replace(/-/g, ' ') + ' ' + p.tags.filter(t => t.length < 40).join(' '));

export function applyFilters(list: Slim[], f: Filters): Slim[] {
  const qw = norm(f.q).split(/\s+/).filter(Boolean);
  const uw = norm(f.use).split(/\s+/).filter(Boolean);
  let out = list.filter(p => {
    if (f.category && p.category !== f.category) return false;
    if (f.min != null && p.price < f.min) return false;
    if (f.max != null && p.price > f.max) return false;
    if (f.rating && p.rating < f.rating) return false;
    if (f.avail === 'in' && !p.available) return false;
    if (f.avail === 'out' && p.available) return false;
    if (f.discount && p.discount < f.discount) return false;
    if (f.colors && p.colors < f.colors) return false;
    if (qw.length || uw.length) {
      const h = hay(p);
      if (!qw.every(w => h.includes(w))) return false;
      if (uw.length && !uw.some(w => h.includes(w))) return false;
    }
    return true;
  });
  const s = f.sort;
  out = [...out];
  if (s === 'best-selling') out.sort((a, b) => b.reviews - a.reviews);
  else if (s === 'title-ascending') out.sort((a, b) => a.title.localeCompare(b.title));
  else if (s === 'title-descending') out.sort((a, b) => b.title.localeCompare(a.title));
  else if (s === 'price-ascending') out.sort((a, b) => a.price - b.price);
  else if (s === 'price-descending') out.sort((a, b) => b.price - a.price);
  else if (s === 'created-descending') out.reverse();
  else if (s === 'created-ascending') { /* catalog order is treated as oldest-first? keep stable */ }
  return out;
}

/** Build a query string from filters with overrides (undefined/'' removes a key). */
export function buildQuery(f: Filters, over: Record<string, string | undefined> = {}, keepPage = false): string {
  const base: Record<string, string> = {};
  if (f.q) base.q = f.q;
  if (f.category) base.category = f.category;
  if (f.band) base.price = f.band;
  else { if (f.min != null) base.min = String(f.min); if (f.max != null) base.max = String(f.max); }
  if (f.rating) base.rating = String(f.rating);
  if (f.avail) base.avail = f.avail;
  if (f.discount) base.discount = String(f.discount);
  if (f.colors) base.colors = String(f.colors);
  if (f.sort) base.sort_by = f.sort;
  if (f.use) base.use = f.use;
  if (keepPage && f.page > 1) base.page = String(f.page);
  for (const [k, v] of Object.entries(over)) { if (v === undefined || v === '') delete base[k]; else base[k] = v; }
  const qs = new URLSearchParams(base).toString();
  return qs ? '?' + qs : '';
}

export function activeChips(f: Filters, catLabel: (h: string) => string, fixedCategory: boolean): { label: string; remove: Record<string, string | undefined> }[] {
  const c: { label: string; remove: Record<string, string | undefined> }[] = [];
  if (f.q) c.push({ label: `Search: ${f.q}`, remove: { q: undefined } });
  if (f.use) c.push({ label: `Use: ${f.use}`, remove: { use: undefined } });
  if (f.category && !fixedCategory) c.push({ label: catLabel(f.category), remove: { category: undefined } });
  if (f.band) c.push({ label: PRICE_BANDS.find(b => b.value === f.band)!.label, remove: { price: undefined } });
  else if (f.min != null || f.max != null) c.push({ label: `Rs.${f.min ?? 0} - ${f.max != null ? 'Rs.' + f.max : 'above'}`, remove: { min: undefined, max: undefined } });
  if (f.rating) c.push({ label: `${f.rating}+ stars`, remove: { rating: undefined } });
  if (f.avail) c.push({ label: f.avail === 'in' ? 'In stock' : 'Out of stock', remove: { avail: undefined } });
  if (f.discount) c.push({ label: `${f.discount}% off or more`, remove: { discount: undefined } });
  if (f.colors) c.push({ label: `${f.colors}+ colours`, remove: { colors: undefined } });
  return c;
}
