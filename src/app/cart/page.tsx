'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CartLineRow, Empty, useCartData } from '@/components/auth/CartLines';
import { COUPONS } from '@/components/auth/useCatalog';
import { inr } from '@/lib/format';

export default function CartPage() {
  const { lines, byId, subtotal } = useCartData();
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { try { const c = localStorage.getItem('boat_coupon'); if (c && COUPONS[c]) { setApplied(c); setCode(c); setMsg(`Coupon ${c} applied: 5% off on prepaid orders`); } } catch { /* */ } }, []);
  const apply = () => {
    const c = code.trim().toUpperCase();
    if (COUPONS[c]) { setApplied(c); setMsg(`Coupon ${c} applied: 5% off on prepaid orders`); try { localStorage.setItem('boat_coupon', c); } catch { /* */ } }
    else { setApplied(null); setMsg('Invalid coupon'); try { localStorage.removeItem('boat_coupon'); } catch { /* */ } }
  };
  const discount = applied ? Math.round(subtotal * COUPONS[applied]) : 0;
  return (
    <div className="container-boat py-8">
      <h1 className="text-2xl font-bold mb-4">Your Cart</h1>
      {lines.length === 0 ? <Empty /> : (
        <div className="grid lg:grid-cols-[1fr_380px] gap-8">
          <div>{lines.map(l => <CartLineRow key={l.key} l={l} p={byId(l.productId)} />)}</div>
          <aside className="border border-line rounded-[10px] p-4 h-fit">
            <div className="flex gap-2 mb-1">
              <input value={code} onChange={e => setCode(e.target.value)} placeholder="Enter coupon code" className="flex-1 border border-line rounded-lg px-3 py-2 text-sm uppercase" />
              <button onClick={apply} className="bg-black text-white px-4 rounded-lg text-sm font-semibold">Apply</button>
            </div>
            {msg && <p className={`text-xs mb-2 ${applied ? 'text-green-700' : 'text-brand'}`}>{msg}</p>}
            <dl className="text-sm space-y-2 mt-3">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Discount</dt><dd>{discount ? '- ' + inr(discount) : inr(0)}</dd></div>
              <div className="flex justify-between"><dt>Shipping</dt><dd>Free</dd></div>
              <div className="flex justify-between font-bold text-base border-t border-line pt-3"><dt>Total</dt><dd>{inr(subtotal - discount)}</dd></div>
            </dl>
            <Link href="/checkout" className="block text-center bg-brand text-white font-semibold py-3 rounded-lg mt-4">Checkout</Link>
            <Link href="/collections/all" className="block text-center text-sm underline mt-3">Continue shopping</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
