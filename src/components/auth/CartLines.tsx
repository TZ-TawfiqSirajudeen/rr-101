'use client';
import Link from 'next/link';
import { useCart } from '@/components/Providers';
import { useCatalog } from '@/components/auth/useCatalog';
import { inr, img } from '@/lib/format';
import type { CartLine, Slim } from '@/lib/types';

export function lineTotal(lines: CartLine[], byId: (id: string) => Slim | undefined) {
  return lines.reduce((s, l) => s + (byId(l.productId)?.price ?? 0) * l.qty, 0);
}

export function Stepper({ k, qty }: { k: string; qty: number }) {
  const { setQty } = useCart();
  return (
    <div className="inline-flex items-center border border-line rounded-lg overflow-hidden">
      <button aria-label="Decrease quantity" className="w-8 h-8 text-lg hover:bg-gray-100" onClick={() => setQty(k, qty - 1)}>-</button>
      <span className="w-8 text-center text-sm font-semibold">{qty}</span>
      <button aria-label="Increase quantity" className="w-8 h-8 text-lg hover:bg-gray-100" onClick={() => setQty(k, qty + 1)}>+</button>
    </div>
  );
}

export function CartLineRow({ l, p }: { l: CartLine; p?: Slim }) {
  const { remove } = useCart();
  return (
    <div className="flex gap-3 py-3 border-b border-line">
      <Link href={p ? `/products/${p.handle}` : '#'} className="w-20 h-20 shrink-0 rounded-lg bg-gray-100 overflow-hidden">
        {p && /* eslint-disable-next-line @next/next/no-img-element */ <img src={img(p.image, 160)} alt={p.title} className="w-full h-full object-cover" />}
      </Link>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold line-clamp-2">{p?.title ?? 'Product'}</p>
        {l.variantTitle && l.variantTitle !== 'Default Title' && <p className="text-xs text-muted mt-0.5">{l.variantTitle}</p>}
        <p className="text-sm font-bold mt-1">{p ? inr(p.price) : ''} {p && p.mrp > p.price && <span className="text-xs text-muted line-through font-normal ml-1">{inr(p.mrp)}</span>}</p>
        <div className="flex items-center justify-between mt-2">
          <Stepper k={l.key} qty={l.qty} />
          <button className="text-xs text-muted underline" onClick={() => remove(l.key)}>Remove</button>
        </div>
      </div>
    </div>
  );
}

export function Empty({ onClick }: { onClick?: () => void }) {
  return (
    <div className="text-center py-16 px-4">
      <p className="text-xl font-bold">Your cart is feeling lonely</p>
      <Link href="/collections/all" onClick={onClick} className="inline-block mt-5 bg-brand text-white font-semibold px-8 py-3 rounded-lg">Start shopping</Link>
    </div>
  );
}

export function useCartData() {
  const { lines } = useCart();
  const { byId, ready } = useCatalog();
  const subtotal = lineTotal(lines, byId);
  return { lines, byId, ready, subtotal };
}
