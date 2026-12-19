'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart, useWishlist } from '@/components/Providers';
import { inr, img } from '@/lib/format';
import type { Product } from '@/lib/types';

const Star = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff" aria-hidden><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z" /></svg>;

function Accordion({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  const [o, setO] = useState(open);
  return (
    <div className="border-b border-line">
      <button onClick={() => setO(!o)} aria-expanded={o} className="flex w-full items-center justify-between py-4 text-left text-base font-bold">{title}<span className="text-xl">{o ? '−' : '+'}</span></button>
      {o && <div className="pb-4 text-sm leading-relaxed text-ink">{children}</div>}
    </div>
  );
}

export default function PdpClient({ product, specs, description }: { product: Product; specs: [string, string][]; description: string }) {
  const p = product;
  const router = useRouter();
  const cart = useCart();
  const wish = useWishlist();
  const [vi, setVi] = useState(0);
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [pin, setPin] = useState('');
  const [pinMsg, setPinMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const v = p.variants[vi] ?? p.variants[0];
  const images = useMemo(() => {
    const list = [...p.images];
    if (v?.image && !list.includes(v.image)) list.unshift(v.image);
    return list;
  }, [p.images, v]);
  const main = images[imgIdx] ?? images[0];
  const price = v?.price ?? p.price;
  const mrp = v?.mrp ?? p.mrp;
  const off = mrp > price ? Math.round((1 - price / mrp) * 100) : 0;
  const avail = v ? v.available : p.available;
  const hasColors = p.variants.length > 1 || (p.variants[0] && p.variants[0].title !== 'Default Title' && !!p.colorOption);

  const pickVariant = (i: number) => {
    setVi(i);
    const vimg = p.variants[i]?.image;
    const idx = vimg ? images.indexOf(vimg) : -1;
    setImgIdx(idx >= 0 ? idx : 0);
  };
  const add = () => { if (!v || !avail) return false; cart.add(p.id, v.id, v.title, qty); return true; };
  const checkPin = () => {
    if (!/^[1-9][0-9]{5}$/.test(pin)) { setPinMsg({ ok: false, text: 'Please enter a valid 6-digit pincode' }); return; }
    const d = new Date(Date.now() + 3 * 86400000);
    setPinMsg({ ok: true, text: `Delivery by ${d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}` });
  };
  const wished = wish.has(p.id);
  const dist = useMemo(() => {
    const r = p.rating || 4.2;
    const w = [Math.pow(r / 5, 6), Math.pow(r / 5, 3) * 0.4, 0.15, 0.07, 0.04];
    const sum = w.reduce((a, b) => a + b, 0);
    return w.map(x => Math.round((x / sum) * 100));
  }, [p.rating]);

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        {/* gallery */}
        <div className="min-w-0 md:flex md:flex-row-reverse md:items-start md:gap-3">
          <div className="relative aspect-square min-w-0 flex-1 overflow-hidden rounded-[10px] bg-gray-50">
            {off > 0 && <span className="absolute left-3 top-3 z-10 rounded bg-brand px-2 py-1 text-xs font-bold text-white">{off}% off</span>}
            {main && <img src={img(main, 900)} alt={p.title} className="h-full w-full object-contain" />}
          </div>
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto md:mt-0 md:w-20 md:flex-col md:overflow-y-auto md:overflow-x-hidden md:max-h-[560px]">
            {images.map((src, i) => (
              <button key={src + i} onClick={() => setImgIdx(i)} aria-label={`Image ${i + 1}`} className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-gray-50 md:h-20 md:w-20 ${i === imgIdx ? 'border-brand' : 'border-transparent'}`}>
                <img src={img(src, 160)} alt="" className="h-full w-full object-contain" />
              </button>
            ))}
          </div>
        </div>

        {/* info */}
        <div>
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-xl font-extrabold leading-snug md:text-2xl">{p.title}</h1>
            <button onClick={() => wish.toggle(p.id)} aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wished} className="shrink-0 rounded-full border border-line p-2">
              <svg width="22" height="22" viewBox="0 0 24 24" fill={wished ? '#db1313' : 'none'} stroke={wished ? '#db1313' : '#000'} strokeWidth="2"><path d="M12 21s-7-4.6-9.5-9C1 9 2.500 5.500 6 5.500c2 0 3.500 1 6 3.500 2.500-2.500 4-3.500 6-3.500 3.500 0 5 3.500 3.500 6.500C19 16.400 12 21 12 21z" /></svg>
            </button>
          </div>
          {p.reviews > 0 && (
            <div className="mt-2 flex items-center gap-2 text-sm">
              <span className="flex items-center gap-1 rounded bg-[#0a8f3c] px-2 py-0.5 font-bold text-white">{p.rating.toFixed(1)} <Star /></span>
              <span className="text-muted">{p.reviews.toLocaleString('en-IN')} reviews</span>
            </div>
          )}
          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold">{inr(price)}</span>
            {off > 0 && <span className="text-base text-muted line-through">{inr(mrp)}</span>}
            {off > 0 && <span className="rounded bg-brand/10 px-2 py-0.5 text-sm font-bold text-brand">{off}% off</span>}
          </div>
          <p className="text-xs text-muted">Inclusive of all taxes</p>

          {/* offers */}
          <div className="mt-4 rounded-[10px] border border-dashed border-brand/50 bg-brand/5 p-3 text-sm">
            <div className="mb-1 font-bold">Offers</div>
            <ul className="space-y-1">
              <li>EXTRA 5% OFF on Prepaid Orders | Code: <b>BOATHEAD</b></li>
              <li>Get EXTRA Rs.100 OFF on orders above Rs.1499 | Code: <b>BIG100</b></li>
              <li>No Cost EMI available on select cards</li>
            </ul>
          </div>

          {/* colours */}
          {hasColors && (
            <div className="mt-5">
              <div className="mb-2 text-sm font-bold">{p.colorOption ?? 'Color'}: <span className="font-medium text-muted">{v?.title}</span></div>
              <div className="flex flex-wrap gap-2">
                {p.variants.map((x, i) => (
                  <button key={x.id} onClick={() => pickVariant(i)} disabled={!x.available} aria-pressed={i === vi}
                    className={`rounded-full border-2 px-4 py-1.5 text-sm font-medium ${i === vi ? 'border-boat-black bg-boat-black text-white' : 'border-line bg-white'} ${!x.available ? 'opacity-40 line-through' : ''}`}>{x.option1 ?? x.title}</button>
                ))}
              </div>
            </div>
          )}

          {/* qty + CTA */}
          <div className="mt-5 flex items-center gap-3">
            <span className="text-sm font-bold">Quantity</span>
            <div className="flex items-center rounded-lg border border-line">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity" className="h-10 w-10 text-lg">&minus;</button>
              <span className="w-10 text-center text-sm font-semibold" aria-live="polite">{qty}</span>
              <button onClick={() => setQty(Math.min(10, qty + 1))} aria-label="Increase quantity" className="h-10 w-10 text-lg">+</button>
            </div>
          </div>
          {!avail && <p className="mt-3 text-sm font-bold text-brand">Currently out of stock</p>}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button disabled={!avail} onClick={() => { if (add()) cart.openDrawer(); }} className="rounded-lg border-2 border-boat-black py-3.5 text-sm font-bold uppercase disabled:opacity-40">Add to Cart</button>
            <button disabled={!avail} onClick={() => { if (add()) router.push('/cart'); }} className="rounded-lg bg-brand py-3.5 text-sm font-bold uppercase text-white disabled:opacity-40">Buy Now</button>
          </div>

          {/* pincode */}
          <div className="mt-5 rounded-[10px] border border-line p-3">
            <div className="mb-2 text-sm font-bold">Check delivery</div>
            <div className="flex gap-2">
              <input value={pin} onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setPinMsg(null); }} onKeyDown={e => e.key === 'Enter' && checkPin()} inputMode="numeric" placeholder="Enter pincode" aria-label="Pincode" className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2 text-sm" />
              <button onClick={checkPin} className="rounded-lg bg-boat-black px-5 text-sm font-bold text-white">Check</button>
            </div>
            {pinMsg && <p className={`mt-2 text-sm ${pinMsg.ok ? 'font-semibold text-[#0a8f3c]' : 'text-brand'}`}>{pinMsg.text}</p>}
          </div>

          {/* trust */}
          <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs font-semibold">
            {[['12+3 Months Warranty', 'M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z'], ['7-day Replacement', 'M4 4v6h6M20 20v-6h-6M20 10a8 8 0 00-14-3M4 14a8 8 0 0014 3'], ['GST Billing', 'M6 2h12v20l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6']].map(([t, d]) => (
              <div key={t} className="flex flex-col items-center gap-1.5 rounded-[10px] bg-gray-50 p-3">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>{t}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* info accordions */}
      <div className="mt-10 grid gap-x-10 md:grid-cols-2">
        <div>
          <Accordion title="Description" open><p className="whitespace-pre-line">{description}</p></Accordion>
          <Accordion title="Specifications">
            <table className="w-full text-sm"><tbody>{specs.map(([k, val]) => <tr key={k} className="border-b border-line last:border-0"><td className="w-2/5 py-2 font-semibold">{k}</td><td className="py-2 text-muted">{val}</td></tr>)}</tbody></table>
          </Accordion>
        </div>
        <div>
          <Accordion title="Reviews" open>
            <div className="flex items-center gap-5">
              <div className="text-center"><div className="text-4xl font-extrabold">{p.rating.toFixed(1)}</div><div className="text-xs text-muted">{p.reviews.toLocaleString('en-IN')} reviews</div></div>
              <div className="flex-1 space-y-1">
                {dist.map((pc, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs"><span className="w-6">{5 - i} star</span><div className="h-2 flex-1 overflow-hidden rounded bg-gray-200"><div className="h-full bg-[#0a8f3c]" style={{ width: pc + '%' }} /></div><span className="w-8 text-right text-muted">{pc}%</span></div>
                ))}
              </div>
            </div>
          </Accordion>
        </div>
      </div>

      {/* sticky mobile bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-white p-3 md:hidden">
        <div className="min-w-0"><div className="text-lg font-extrabold leading-none">{inr(price)}</div>{off > 0 && <div className="text-xs text-muted line-through">{inr(mrp)}</div>}</div>
        <button disabled={!avail} onClick={() => { if (add()) cart.openDrawer(); }} className="ml-auto flex-1 rounded-lg bg-brand py-3 text-sm font-bold uppercase text-white disabled:opacity-40">Add to Cart</button>
      </div>
    </>
  );
}
