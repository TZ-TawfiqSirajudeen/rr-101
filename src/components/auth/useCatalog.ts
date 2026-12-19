'use client';
import { useEffect, useState } from 'react';
import type { Slim } from '@/lib/types';
let cache: Slim[] | null = null;
let pending: Promise<Slim[]> | null = null;
export function loadCatalog(): Promise<Slim[]> {
  if (cache) return Promise.resolve(cache);
  if (!pending) pending = fetch('/api/catalog').then(r => r.json()).then((d: Slim[]) => (cache = Array.isArray(d) ? d : [])).catch(() => { pending = null; return [] as Slim[]; });
  return pending;
}
export function useCatalog() {
  const [items, setItems] = useState<Slim[]>(cache || []);
  const [ready, setReady] = useState(!!cache);
  useEffect(() => { let on = true; loadCatalog().then(d => { if (on) { setItems(d); setReady(true); } }); return () => { on = false; }; }, []);
  const byId = (id: string) => items.find(p => p.id === id);
  return { items, ready, byId };
}
export const FREE_SHIP = 499;
export const COUPONS: Record<string, number> = { BOATHEAD: 0.05, XMAS26: 0.05 };
export type Order = { id: string; uid?: string; date: string; items: { productId: string; title: string; variantTitle: string; qty: number; price: number }[]; total: number; payment: string; address: Record<string, string> };
