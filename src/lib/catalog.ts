// SERVER-ONLY helpers (imports the 500-product JSON). Client components must use /api/catalog or props.
import raw from '@/data/catalog.json';
import type { Product, Slim } from './types';
export const CATEGORIES: { handle: string; label: string }[] = [
  { handle: 'true-wireless-earbuds', label: 'True Wireless Earbuds' },
  { handle: 'smart-watches', label: 'Smart Watches' },
  { handle: 'wireless-neckbands', label: 'Wireless Neckbands' },
  { handle: 'headphones', label: 'Wireless Headphones' },
  { handle: 'wireless-speakers', label: 'Wireless Speakers' },
  { handle: 'soundbars', label: 'Soundbars' },
  { handle: 'wired-earphones', label: 'Wired Earphones' },
  { handle: 'power-banks', label: 'Power Banks' },
  { handle: 'chargers-cables', label: 'Chargers and Cables' },
  { handle: 'trimmers', label: 'Trimmers' },
];
export const all = raw as unknown as Product[];
export const byHandle = (h: string) => all.find(p => p.handle === h);
export const byId = (id: string) => all.find(p => p.id === id);
export const slim = (p: Product): Slim => ({ id: p.id, handle: p.handle, title: p.title, category: p.category, price: p.price, mrp: p.mrp, discount: p.discount, rating: p.rating, reviews: p.reviews, tags: p.tags, available: p.available, image: p.images[0] ?? '', colors: p.variants.length });
export const allSlim = () => all.map(slim);
export const shortTitle = (t: string) => t.split('|')[0].trim();
