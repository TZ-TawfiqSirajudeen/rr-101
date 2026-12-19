'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { useCart } from '@/components/Providers';
import { CartLineRow, Empty, useCartData } from '@/components/auth/CartLines';
import { FREE_SHIP } from '@/components/auth/useCatalog';
import { inr } from '@/lib/format';

export default function CartDrawer() {
  const { open, closeDrawer } = useCart();
  const { lines, byId, subtotal } = useCartData();
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') closeDrawer(); };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [open, closeDrawer]);
  const left = Math.max(0, FREE_SHIP - subtotal);
  return (
    <div className={`fixed inset-0 z-[100] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-black/50 transition-opacity duration-[600ms] ease-in-out motion-reduce:transition-none ${open ? 'opacity-100' : 'opacity-0'}`} onClick={closeDrawer} />
      <aside role="dialog" aria-label="Your Cart" className={`absolute right-0 top-0 h-full w-full max-w-[420px] bg-white flex flex-col transition-[transform,visibility] duration-[600ms] ease-[cubic-bezier(.75,0,.175,1)] will-change-transform motion-reduce:transition-none ${open ? 'visible translate-x-0' : 'invisible translate-x-full'}`}>
        <div className="flex items-center justify-between px-4 py-4 border-b border-line">
          <h2 className="text-lg font-semibold">Shopping Cart <span className="text-sm font-normal text-muted">({lines.reduce((n, l) => n + l.qty, 0)})</span></h2>
          <button aria-label="Close cart" className="text-2xl leading-none px-2" onClick={closeDrawer}>&times;</button>
        </div>
        {lines.length === 0 ? <div className="flex-1 flex items-center justify-center"><Empty onClick={closeDrawer} /></div> : (
          <>
            <div className="px-4 py-3 bg-gray-50 text-xs border-b border-line">
              {left > 0 ? <>Add <b>{inr(left)}</b> more for free shipping</> : <b className="text-green-700">You have unlocked free shipping</b>}
              <div className="h-1.5 bg-gray-200 rounded mt-2"><div className="h-full bg-[#12b886] rounded" style={{ width: `${Math.min(100, (subtotal / FREE_SHIP) * 100)}%` }} /></div>
            </div>
            <div className="flex-1 overflow-y-auto px-4">{lines.map(l => <CartLineRow key={l.key} l={l} p={byId(l.productId)} />)}</div>
            <div className="p-4 border-t border-line">
              <div className="flex justify-between font-bold mb-1"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
              <p className="text-xs text-muted mb-3">Shipping and taxes calculated at checkout.</p>
              <div className="grid grid-cols-2 gap-3">
                <Link href="/cart" onClick={closeDrawer} className="text-center bg-[#1a2024] text-white font-medium py-3 rounded-lg">View Cart</Link>
                <Link href="/checkout" onClick={closeDrawer} className="text-center bg-[#12b886] text-white font-medium py-3 rounded-lg">Checkout</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
