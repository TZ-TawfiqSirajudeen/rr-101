'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { CartLine } from '@/lib/types';
import { createClient } from '@/utils/supabase/client';
import CartDrawer from '@/components/CartDrawer';

export type AppUser = { id: string; email: string; name: string };
export type Auth = { user: AppUser | null; loading: boolean; signUp(email: string, password: string, name: string): Promise<{ error?: string; needsConfirm?: boolean }>; signIn(email: string, password: string): Promise<{ error?: string }>; signOut(): Promise<void>; updateProfile(p: { full_name?: string; phone?: string; address?: Record<string, string> }): Promise<void>; profile: { full_name?: string; phone?: string; address?: Record<string, string> } };
export type Cart = { lines: CartLine[]; count: number; open: boolean; openDrawer(): void; closeDrawer(): void; add(productId: string, variantId: string, variantTitle: string, qty?: number): void; setQty(key: string, qty: number): void; remove(key: string): void; clear(): void };
export type Wishlist = { ids: string[]; count: number; has(id: string): boolean; toggle(id: string): void };
const noop = async () => ({});
export const AuthCtx = createContext<Auth>({ user: null, loading: false, signUp: noop, signIn: noop, signOut: async () => {}, updateProfile: async () => {}, profile: {} });
export const CartCtx = createContext<Cart>({ lines: [], count: 0, open: false, openDrawer() {}, closeDrawer() {}, add() {}, setQty() {}, remove() {}, clear() {} });
export const WishCtx = createContext<Wishlist>({ ids: [], count: 0, has: () => false, toggle() {} });
export const useAuth = () => useContext(AuthCtx);
export const useCart = () => useContext(CartCtx);
export const useWishlist = () => useContext(WishCtx);

type Profile = Auth['profile'];
function ls<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
function lsSet(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } }
function sb() { try { return createClient(); } catch { return null; } }

export default function Providers({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile>({});
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ids, setIds] = useState<string[]>([]);
  const hydrated = useRef(false);
  const linesRef = useRef<CartLine[]>([]);
  const idsRef = useRef<string[]>([]);
  linesRef.current = lines; idsRef.current = ids;

  // hydrate local state
  useEffect(() => {
    setLines(ls<CartLine[]>('boat_cart', [])); setIds(ls<string[]>('boat_wishlist', []));
    setProfile(ls<Profile>('boat_profile', {}));
    Promise.resolve().then(() => { hydrated.current = true; });
  }, []);
  useEffect(() => { if (hydrated.current) lsSet('boat_cart', lines); }, [lines]);
  useEffect(() => { if (hydrated.current) lsSet('boat_wishlist', ids); }, [ids]);

  const syncUser = useCallback(async (u: { id: string; email?: string | null; user_metadata?: Record<string, unknown> } | null) => {
    if (!u) { setUser(null); setLoading(false); return; }
    const meta = (u.user_metadata || {}) as Record<string, string>;
    const au: AppUser = { id: u.id, email: u.email || '', name: meta.full_name || (u.email || '').split('@')[0] };
    setUser(au); setLoading(false);
    const c = sb(); if (!c) return;
    // profile
    try {
      const { data } = await c.from('profiles').select('full_name,phone,address').eq('id', u.id).maybeSingle();
      if (data) { const p = { full_name: data.full_name || au.name, phone: data.phone || '', address: data.address || {} } as Profile; setProfile(p); lsSet('boat_profile', p); }
      else setProfile(p => ({ full_name: au.name, ...p }));
    } catch { setProfile(p => ({ full_name: au.name, ...p })); }
    // merge cart
    try {
      const { data } = await c.from('cart_items').select('product_id,variant_id,qty').eq('user_id', u.id);
      if (data && data.length) {
        setLines(cur => {
          const m = new Map(cur.map(l => [l.key, { ...l }]));
          for (const r of data as { product_id: string; variant_id: string; qty: number }[]) {
            const key = r.product_id + ':' + r.variant_id;
            if (!m.has(key)) m.set(key, { key, productId: r.product_id, variantId: r.variant_id, variantTitle: '', qty: r.qty });
          }
          return [...m.values()];
        });
      }
      const cur = linesRef.current;
      if (cur.length) await c.from('cart_items').upsert(cur.map(l => ({ user_id: u.id, product_id: l.productId, variant_id: l.variantId, qty: l.qty })));
    } catch { /* table missing */ }
    // merge wishlist
    try {
      const { data } = await c.from('wishlist').select('product_id').eq('user_id', u.id);
      if (data && data.length) setIds(cur => Array.from(new Set([...cur, ...(data as { product_id: string }[]).map(r => r.product_id)])));
      const cur = idsRef.current;
      if (cur.length) await c.from('wishlist').upsert(cur.map(p => ({ user_id: u.id, product_id: p })));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const c = sb(); if (!c) { setLoading(false); return; }
    let sub: { unsubscribe(): void } | null = null;
    try {
      c.auth.getSession().then(({ data }) => syncUser(data.session?.user ?? null)).catch(() => setLoading(false));
      sub = c.auth.onAuthStateChange((_e, s) => { syncUser(s?.user ?? null); }).data.subscription;
    } catch { setLoading(false); }
    return () => sub?.unsubscribe();
  }, [syncUser]);

  const auth = useMemo<Auth>(() => ({
    user, loading, profile,
    async signUp(email, password, name) {
      try {
        const c = sb(); if (!c) return { error: 'Service unavailable. Try again later.' };
        const { data, error } = await c.auth.signUp({ email, password, options: { data: { full_name: name } } });
        if (error) return { error: /registered|exists/i.test(error.message) ? 'An account with this email already exists. Please log in.' : error.message };
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) return { error: 'An account with this email already exists. Please log in.' };
        if (!data.session) return { needsConfirm: true };
        return {};
      } catch { return { error: 'Network error. Please try again.' }; }
    },
    async signIn(email, password) {
      try {
        const c = sb(); if (!c) return { error: 'Service unavailable. Try again later.' };
        const { error } = await c.auth.signInWithPassword({ email, password });
        if (error) return { error: /invalid/i.test(error.message) ? 'Incorrect email or password.' : /confirm/i.test(error.message) ? 'Please confirm your email first.' : error.message };
        return {};
      } catch { return { error: 'Network error. Please try again.' }; }
    },
    async signOut() { try { await sb()?.auth.signOut(); } catch { /* ignore */ } setUser(null); },
    async updateProfile(p) {
      const next = { ...profile, ...p }; setProfile(next); lsSet('boat_profile', next);
      if (!user) return;
      try {
        const c = sb();
        await c?.from('profiles').upsert({ id: user.id, full_name: next.full_name, phone: next.phone, address: next.address });
        if (p.full_name) await c?.auth.updateUser({ data: { full_name: p.full_name } });
      } catch { /* ignore */ }
    },
  }), [user, loading, profile]);

  const cart = useMemo<Cart>(() => {
    const push = async (l: CartLine | null, key?: string, qty?: number) => {
      if (!user) return;
      try {
        const c = sb(); if (!c) return;
        if (l) await c.from('cart_items').upsert({ user_id: user.id, product_id: l.productId, variant_id: l.variantId, qty: l.qty });
        else if (key) {
          const [p, v] = key.split(':');
          if (qty === 0) await c.from('cart_items').delete().eq('user_id', user.id).eq('product_id', p).eq('variant_id', v);
        }
      } catch { /* ignore */ }
    };
    return {
      lines, count: lines.reduce((s, l) => s + l.qty, 0), open,
      openDrawer: () => setOpen(true), closeDrawer: () => setOpen(false),
      add(productId, variantId, variantTitle, qty = 1) {
        const key = productId + ':' + variantId;
        const ex = linesRef.current.find(l => l.key === key);
        const line: CartLine = ex ? { ...ex, qty: ex.qty + qty } : { key, productId, variantId, variantTitle, qty };
        setLines(cur => cur.some(l => l.key === key) ? cur.map(l => l.key === key ? line : l) : [...cur, line]);
        push(line); setOpen(true);
      },
      setQty(key, qty) {
        if (qty <= 0) { setLines(cur => cur.filter(l => l.key !== key)); push(null, key, 0); return; }
        const ex = linesRef.current.find(l => l.key === key);
        setLines(cur => cur.map(l => l.key === key ? { ...l, qty } : l));
        if (ex) push({ ...ex, qty });
      },
      remove(key) { setLines(cur => cur.filter(l => l.key !== key)); push(null, key, 0); },
      clear() {
        const cur = linesRef.current; setLines([]);
        if (user) cur.forEach(l => push(null, l.key, 0));
      },
    };
  }, [lines, open, user]);

  const wish = useMemo<Wishlist>(() => ({
    ids, count: ids.length, has: id => ids.includes(id),
    toggle(id) {
      const had = idsRef.current.includes(id);
      setIds(cur => had ? cur.filter(x => x !== id) : [...cur, id]);
      if (!user) return;
      (async () => {
        try {
          const c = sb(); if (!c) return;
          if (had) await c.from('wishlist').delete().eq('user_id', user.id).eq('product_id', id);
          else await c.from('wishlist').upsert({ user_id: user.id, product_id: id });
        } catch { /* ignore */ }
      })();
    },
  }), [ids, user]);

  return (
    <AuthCtx.Provider value={auth}><CartCtx.Provider value={cart}><WishCtx.Provider value={wish}>
      {children}
      <CartDrawer />
    </WishCtx.Provider></CartCtx.Provider></AuthCtx.Provider>
  );
}
