'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, useCart } from '@/components/Providers';
import { useCartData } from '@/components/auth/CartLines';
import { COUPONS, type Order } from '@/components/auth/useCatalog';
import { inr } from '@/lib/format';
import { createClient } from '@/utils/supabase/client';

const F = ['name', 'phone', 'line1', 'city', 'state', 'pincode'] as const;
const L: Record<string, string> = { name: 'Full name', phone: 'Phone', line1: 'Address', city: 'City', state: 'State', pincode: 'Pincode' };

export default function CheckoutPage() {
  const { user, loading, profile, updateProfile } = useAuth();
  const { clear } = useCart();
  const { lines, byId, subtotal } = useCartData();
  const router = useRouter();
  const [addr, setAddr] = useState<Record<string, string>>({});
  const [pay, setPay] = useState<'cod' | 'prepaid'>('cod');
  const [err, setErr] = useState('');
  const [done, setDone] = useState<Order | null>(null);
  const [coupon, setCoupon] = useState('');

  useEffect(() => { if (!loading && !user) router.replace('/login?next=/checkout'); }, [loading, user, router]);
  useEffect(() => { try { setCoupon(localStorage.getItem('boat_coupon') || ''); } catch { /* */ } }, []);
  useEffect(() => { setAddr(a => ({ name: profile.full_name || '', phone: profile.phone || '', ...(profile.address || {}), ...a })); }, [profile]);

  if (loading || !user) return <div className="container-boat py-16 text-center text-muted">Loading...</div>;
  if (done) return (
    <div className="container-boat py-16 text-center max-w-lg">
      <h1 className="text-2xl font-bold">Order confirmed</h1>
      <p className="mt-2">Thank you, {user.name}. Your order <b>#{done.id}</b> has been placed.</p>
      <p className="text-sm text-muted mt-1">Total {inr(done.total)} - {done.payment}</p>
      <div className="flex gap-3 justify-center mt-6">
        <Link href="/account" className="border border-black px-6 py-3 rounded-lg font-semibold">View orders</Link>
        <Link href="/collections/all" className="bg-brand text-white px-6 py-3 rounded-lg font-semibold">Continue shopping</Link>
      </div>
    </div>
  );
  if (lines.length === 0) return <div className="container-boat py-16 text-center"><p className="text-xl font-bold">Your cart is feeling lonely</p><Link href="/collections/all" className="inline-block mt-4 bg-brand text-white px-8 py-3 rounded-lg font-semibold">Start shopping</Link></div>;

  const disc = pay === 'prepaid' && COUPONS[coupon] ? Math.round(subtotal * COUPONS[coupon]) : 0;
  const total = subtotal - disc;

  async function place(e: React.FormEvent) {
    e.preventDefault();
    for (const f of F) if (!addr[f]?.trim()) return setErr(`${L[f]} is required.`);
    if (!/^\d{10}$/.test(addr.phone.replace(/\s/g, ''))) return setErr('Enter a valid 10-digit phone number.');
    if (!/^\d{6}$/.test(addr.pincode.trim())) return setErr('Enter a valid 6-digit pincode.');
    setErr('');
    const { name, phone, ...address } = addr;
    updateProfile({ full_name: name, phone, address });
    const order: Order = {
      id: 'BT' + Date.now().toString().slice(-8), date: new Date().toISOString(),
      items: lines.map(l => ({ productId: l.productId, title: byId(l.productId)?.title ?? 'Product', variantTitle: l.variantTitle, qty: l.qty, price: byId(l.productId)?.price ?? 0 })),
      uid: user!.id, total, payment: pay === 'cod' ? 'Cash on delivery' : 'Prepaid (demo)', address: addr,
    };
    try { const o: Order[] = JSON.parse(localStorage.getItem('boat_orders') || '[]'); localStorage.setItem('boat_orders', JSON.stringify([order, ...o])); } catch { /* */ }
    try { await createClient().from('orders').insert({ user_id: user!.id, items: order.items, total }); } catch { /* table may not exist */ }
    clear(); setDone(order);
  }
  const cls = 'w-full border border-line rounded-lg px-3 py-3 text-sm outline-none focus:border-black';
  return (
    <div className="container-boat py-8">
      <h1 className="text-2xl font-bold mb-4">Checkout</h1>
      <form onSubmit={place} noValidate className="grid lg:grid-cols-[1fr_380px] gap-8">
        <div>
          <h2 className="font-bold mb-3">Delivery address</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {F.map(f => <label key={f} className={`text-sm font-semibold ${f === 'line1' ? 'sm:col-span-2' : ''}`}>{L[f]}<input className={cls + ' mt-1 font-normal'} value={addr[f] || ''} onChange={e => setAddr({ ...addr, [f]: e.target.value })} /></label>)}
          </div>
          <h2 className="font-bold mt-6 mb-3">Payment</h2>
          <label className="flex items-center gap-2 border border-line rounded-lg p-3 mb-2"><input type="radio" checked={pay === 'cod'} onChange={() => setPay('cod')} /> Cash on delivery</label>
          <label className="flex items-center gap-2 border border-line rounded-lg p-3"><input type="radio" checked={pay === 'prepaid'} onChange={() => setPay('prepaid')} /> Prepaid (demo, no payment taken)</label>
        </div>
        <aside className="border border-line rounded-[10px] p-4 h-fit">
          <h2 className="font-bold mb-3">Order summary</h2>
          {lines.map(l => <div key={l.key} className="flex justify-between text-sm py-1 gap-3"><span className="line-clamp-1">{byId(l.productId)?.title ?? 'Product'} x {l.qty}</span><span>{inr((byId(l.productId)?.price ?? 0) * l.qty)}</span></div>)}
          <dl className="text-sm space-y-2 mt-3 border-t border-line pt-3">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Discount</dt><dd>{disc ? '- ' + inr(disc) : inr(0)}</dd></div>
            <div className="flex justify-between"><dt>Shipping</dt><dd>Free</dd></div>
            <div className="flex justify-between font-bold text-base border-t border-line pt-3"><dt>Total</dt><dd>{inr(total)}</dd></div>
          </dl>
          {err && <p role="alert" className="text-sm text-brand mt-3">{err}</p>}
          <button className="w-full bg-brand text-white font-semibold py-3 rounded-lg mt-4">Place order</button>
        </aside>
      </form>
    </div>
  );
}
