'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart, useWishlist } from '@/components/Providers';
import { img } from '@/lib/format';
const inr = (n: number) => '\u20b9' + Math.round(n).toLocaleString('en-IN');
import type { Product } from '@/lib/types';

const SAMPLE_REVIEWS = [
  { name: 'Rohit S.', date: 'Nov 2026', stars: 5, title: 'Worth every rupee', text: 'Sound is punchy, battery easily lasts the week and the fit is comfortable. Delivery was quick.' },
  { name: 'Ananya K.', date: 'Oct 2026', stars: 4, title: 'Great build for the price', text: 'Connects instantly and the mics are decent on calls. The case could be slightly smaller.' },
  { name: 'Vignesh M.', date: 'Sep 2026', stars: 5, title: 'Bass lovers will enjoy this', text: 'Using it daily for gym and commute. Happy with the boAt Signature Sound and the fast charging.' },
];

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

  const highlights = useMemo(() => {
    const t = p.title; const out: [string, string][] = [];
    const m = (re: RegExp) => t.match(re);
    const pb = m(/(\d+)\s*(?:H|Hours?|Hrs?)\s*Playback/i); if (pb) out.push([`${pb[1]} Hours`, 'Playback']);
    const anc = m(/(\d+)\s*dB\s*(?:Hybrid\s*)?ANC/i); if (anc) out.push([`${anc[1]}dB`, 'Active Noise Cancellation']);
    const dr = m(/(\d+)\s*mm\s*Drivers?/i); if (dr) out.push([`${dr[1]}mm`, 'Dynamic Drivers']);
    const w = m(/(\d+)\s*W\b/); if (w) out.push([`${w[1]}W`, 'Power Output']);
    if (/ENx|mics?/i.test(t)) out.push(['ENx\u2122 Tech', 'Clear Voice Calling']);
    if (/ASAP|fast charg/i.test(t)) out.push(['ASAP\u2122 Charge', 'Fast Charging']);
    if (/IP\d{2}/i.test(t)) out.push([m(/IP\d{2}/i)![0].toUpperCase(), 'Water Resistance']);
    if (/BEAST/i.test(t)) out.push(['BEAST\u2122 Mode', 'Low Latency Gaming']);
    if (/Bluetooth|BT|TWS|Wireless/i.test(t)) out.push(['Bluetooth', 'Wireless Connectivity']);
    out.push(['12+3 Months', 'Warranty']);
    return out.slice(0, 4);
  }, [p.title]);
  const short = p.title.split('|')[0].trim();
  const sub = p.title.includes('|') ? p.title.split('|').slice(1).join('|').trim() : '';
  const go = (d: number) => setImgIdx(i => (i + d + images.length) % images.length);
  const cta = 'h-10 flex-1 rounded-lg text-[15px] font-medium disabled:opacity-40';

  return (
    <>
      <div className="grid gap-5 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-12">
        {/* gallery */}
        <div className="flex min-w-0 flex-col md:flex-row md:items-start md:gap-4">
          <div className="no-scrollbar order-2 mt-3 flex gap-2 overflow-x-auto md:order-none md:mt-0 md:max-h-[420px] md:w-16 md:shrink-0 md:flex-col md:overflow-y-auto md:overflow-x-hidden">
            {images.map((src, i) => (
              <button key={src + i} onClick={() => setImgIdx(i)} aria-label={`Image ${i + 1}`} className={`h-14 w-14 shrink-0 overflow-hidden rounded-[4px] border bg-gray-50 md:h-16 md:w-16 ${i === imgIdx ? 'border-2 border-[#1a2024]' : 'border-line'}`}>
                <img src={img(src, 160)} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <div className="relative aspect-square min-w-0 flex-1 overflow-hidden rounded-[10px]">
            {main && <img src={img(main, 900)} alt={p.title} className="h-full w-full object-contain" />}
            {images.length > 1 && (
              <>
                <button onClick={() => go(-1)} aria-label="Previous image" className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#1a2024] text-white"><svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="#fff" strokeWidth="2"><path d="M8 1L2 7l6 6" /></svg></button>
                <button onClick={() => go(1)} aria-label="Next image" className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#1a2024] text-white"><svg width="10" height="14" viewBox="0 0 10 14" fill="none" stroke="#fff" strokeWidth="2"><path d="M2 1l6 6-6 6" /></svg></button>
              </>
            )}
            {p.reviews > 0 && <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-md bg-white/90 px-2 py-1 text-xs md:hidden"><span className="text-[#f5a623]">&#9733;</span>{p.rating.toFixed(1)} ({p.reviews.toLocaleString('en-IN')})</span>}
          </div>
        </div>

        {/* info */}
        <div className="max-w-[470px]">
          {p.reviews > 0 && (
            <div className="mb-2 hidden items-center gap-1.5 text-xs md:flex">
              <span className="text-[#f5a623]">&#9733;</span><span>{p.rating.toFixed(1)} ({p.reviews.toLocaleString('en-IN')})</span><span className="inline-block h-3 w-3 rounded-full bg-[#1fa971]" aria-hidden />
            </div>
          )}
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-[28px] font-semibold leading-tight">{short}</h1>
            <button onClick={() => wish.toggle(p.id)} aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wished} className="shrink-0 p-1.5">
              <svg width="22" height="22" viewBox="0 0 24 24" fill={wished ? '#db1313' : 'none'} stroke={wished ? '#db1313' : '#1a2024'} strokeWidth="2"><path d="M12 21s-7-4.6-9.5-9C1 9 2.500 5.500 6 5.500c2 0 3.500 1 6 3.500 2.500-2.500 4-3.500 6-3.500 3.500 0 5 3.500 3.500 6.500C19 16.400 12 21 12 21z" /></svg>
            </button>
          </div>
          {sub && <p className="mt-2 text-sm leading-snug text-[#5b656b]">{sub.replace(/\s*\|\s*/g, ', ')}</p>}
          <div className="mt-6 flex flex-wrap items-baseline gap-x-2.5">
            <span className="text-[22px] font-medium">{inr(price)}</span>
            {off > 0 && <span className="text-sm text-[#8a9399] line-through">{inr(mrp)}.00</span>}
            {off > 0 && <span className="text-sm font-semibold text-[#2e9e6a]">{off}% Off</span>}
          </div>
          <p className="mt-1 text-[11px] text-[#5b656b]">MRP(Inclusive of all taxes)</p>

          {/* colours */}
          {hasColors && (
            <div className="mt-6">
              <div className="mb-3 text-base"><b className="font-semibold">Choose your {(p.colorOption ?? 'color').toLowerCase()} :</b> <span className="ml-1">{v?.title}</span></div>
              <div className="flex flex-wrap gap-2.5">
                {p.variants.map((x, i) => {
                  const sw = x.image ?? p.images[0];
                  return (
                    <button key={x.id} onClick={() => pickVariant(i)} disabled={!x.available} aria-pressed={i === vi} aria-label={x.title} title={x.title}
                      className={`h-[50px] w-[50px] overflow-hidden rounded-[6px] border bg-gray-50 ${i === vi ? 'border-2 border-[#1a2024]' : 'border-line'} ${!x.available ? 'opacity-40' : ''}`}>
                      {sw ? <img src={img(sw, 120)} alt="" className="h-full w-full object-cover" /> : <span className="text-[10px]">{x.option1 ?? x.title}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* delivery */}
          <div className="mt-6">
            <div className="mb-2 text-base font-semibold">Check Delivery</div>
            <div className="rounded-lg bg-[#f4f5f7] p-4">
              <div className="flex items-end gap-3 border-b border-[#1a2024]/60 pb-1">
                <input value={pin} onChange={e => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setPinMsg(null); }} onKeyDown={e => e.key === 'Enter' && checkPin()} inputMode="numeric" placeholder="Enter pincode" aria-label="Pincode" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
                <button onClick={checkPin} className="rounded bg-black px-5 py-1 text-xs font-semibold text-white">Check</button>
              </div>
              {pinMsg ? <p className={`mt-2 text-sm font-semibold ${pinMsg.ok ? 'text-[#2e9e6a]' : 'text-brand'}`}>{pinMsg.text}</p> : <p className="mt-2 text-xs text-[#5b656b]">Free delivery | Enter your pincode for delivery date</p>}
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 text-base font-semibold">Users&apos; Love</div>
            <div className="rounded-lg border border-[#f1e27a] bg-[#fffac7] px-4 py-3 text-sm"><div className="border-b border-[#1a2024]/15 pb-1.5">25 Lacs+ units sold on Flipkart</div><div className="pt-1.5">3 Lacs+ 5 <span className="text-[#f5a623]">&#9733;</span> reviews</div></div>
          </div>
          <div className="mt-6">
            <div className="mb-2 text-base font-semibold">Rewards and Payment Offers</div>
            <div className="rounded-lg bg-[#f4f5f7] px-4 py-5 text-sm">Earn upto {Math.max(1, Math.round(price / 20))} boAt reward points on this product</div>
          </div>

          {/* offers */}
          <div className="mt-6">
            <div className="mb-3 text-base font-semibold">Active Offers</div>
            <div className="grid grid-cols-3 gap-3 pt-3">
              {[['MOST POPULAR', 'Buy 2 or more', '6%', 'BOAT6', 'bg-[#2e9e6a]'], ['BEST VALUE', 'Buy 5 or more', '7%', 'BOAT7', 'bg-[#1a2024]'], ['MOST SAVINGS', 'Buy 10 or more', '10%', 'BOAT10', 'bg-[#1a2024]']].map(([tag, t, pc, code, bg]) => (
                <div key={code} className="relative rounded-md border border-[#2e9e6a] bg-gradient-to-b from-[#e3f4ec] to-[#a7dccb] px-2 pb-3 pt-4 text-center">
                  <span className={`absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded px-2 py-0.5 text-[10px] font-semibold text-white ${bg}`}>{tag}</span>
                  <div className="border-b border-white/70 pb-2 text-[15px] leading-tight">{t}</div>
                  <div className="py-1.5 text-xs font-medium text-[#2f4f9d]">Get {pc} Off</div>
                  <div className="text-xs font-bold">Code: {code}</div>
                </div>
              ))}
            </div>
          </div>

          {!avail && <p className="mt-4 text-sm font-bold text-brand">Currently out of stock</p>}
          <div className="mt-6 hidden gap-3 rounded-lg border border-line p-2 md:flex">
            <button disabled={!avail} onClick={() => { if (add()) cart.openDrawer(); }} className={`${cta} bg-[#1a2024] text-white`}>Add To Cart</button>
            <button disabled={!avail} onClick={() => { if (add()) router.push('/cart'); }} className={`${cta} bg-[#12b886] text-white`}>Buy Now</button>
          </div>
        </div>
      </div>

      {/* trust */}
      <div className="mt-10 grid grid-cols-2 gap-4 text-center text-xs md:grid-cols-4">
        {[['12+3 Months Warranty', 'M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z'], ['7-day Replacement', 'M4 4v6h6M20 20v-6h-6M20 10a8 8 0 00-14-3M4 14a8 8 0 0014 3'], ['Free Express Delivery*', 'M2 7h11v9H2zM13 10h5l3 3v3h-8zM6 19a1.500 1.500 0 100-3 1.500 1.500 0 000 3zM17 19a1.500 1.500 0 100-3 1.500 1.500 0 000 3z'], ['GST Billing', 'M6 2h12v20l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6']].map(([t, d]) => (
          <div key={t} className="flex flex-col items-center gap-2">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1a2024" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>{t}
          </div>
        ))}
      </div>

      {/* quick product highlights */}
      {highlights.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">Quick Product Highlights</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {highlights.map(([big, small]) => (
              <div key={big + small} className="rounded-lg bg-[#f4f5f7] px-4 py-5 text-center">
                <div className="text-lg font-semibold leading-tight">{big}</div>
                <div className="mt-1 text-xs text-[#5b656b]">{small}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* info accordions */}
      <div className="mt-10 grid gap-x-10 md:grid-cols-2">
        <div>
          <Accordion title="Description" open><p className="whitespace-pre-line">{description}</p></Accordion>
          <Accordion title="Specifications" open>
            <table className="w-full text-sm"><tbody>{specs.map(([k, val]) => <tr key={k} className="border-b border-line last:border-0"><td className="w-2/5 py-2 font-semibold">{k}</td><td className="py-2 text-muted">{val}</td></tr>)}</tbody></table>
          </Accordion>
        </div>
        <div>
          <Accordion title="Reviews" open>
            <div className="flex items-center gap-5">
              <div className="text-center"><div className="text-4xl font-extrabold">{p.rating.toFixed(1)}</div><div className="text-xs text-muted">{p.reviews.toLocaleString('en-IN')} reviews</div></div>
              <div className="flex-1 space-y-1">
                {dist.map((pc, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs"><span className="w-12 whitespace-nowrap">{5 - i} star</span><div className="h-2 flex-1 overflow-hidden rounded bg-gray-200"><div className="h-full bg-[#0a8f3c]" style={{ width: pc + '%' }} /></div><span className="w-8 text-right text-muted">{pc}%</span></div>
                ))}
              </div>
            </div>
            <div className="mt-6 space-y-5">
              {SAMPLE_REVIEWS.map(r => (
                <div key={r.name} className="border-t border-line pt-4">
                  <div className="flex items-center gap-2 text-xs"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1a2024] font-semibold text-white">{r.name[0]}</span><b>{r.name}</b><span className="rounded bg-[#e3f4ec] px-1.5 py-0.5 text-[10px] font-semibold text-[#2e9e6a]">Verified Buyer</span><span className="ml-auto text-muted">{r.date}</span></div>
                  <div className="mt-1.5 text-[#f5a623]" aria-label={`${r.stars} out of 5`}>{'\u2605'.repeat(r.stars)}<span className="text-[#d5d9dc]">{'\u2605'.repeat(5 - r.stars)}</span></div>
                  <div className="mt-1 font-semibold">{r.title}</div>
                  <p className="text-sm text-[#3a4349]">{r.text}</p>
                </div>
              ))}
              <p className="text-[11px] text-muted">Sample reviews shown for demonstration.</p>
            </div>
          </Accordion>
        </div>
      </div>

      {/* sticky mobile bar */}
      <div className="fixed inset-x-0 bottom-[68px] z-40 rounded-t-xl border border-line bg-white px-3 pb-3 pt-2 shadow-[0_-4px_12px_rgba(0,0,0,.08)] md:hidden">
        <div className="mb-2 flex items-baseline gap-2"><span className="text-xl font-semibold">{inr(price)}</span>{off > 0 && <span className="text-xs text-[#8a9399] line-through">{inr(mrp)}</span>}{off > 0 && <span className="text-xs font-semibold text-[#2e9e6a]">{off}% Off</span>}<span className="text-[10px] text-[#5b656b]">Inclusive of all taxes</span></div>
        <div className="flex gap-3">
          <button disabled={!avail} onClick={() => { if (add()) cart.openDrawer(); }} className="h-11 flex-1 rounded-lg bg-[#1a2024] text-[15px] font-medium text-white disabled:opacity-40">Add To Cart</button>
          <button disabled={!avail} onClick={() => { if (add()) router.push('/cart'); }} className="h-11 flex-1 rounded-lg bg-[#12b886] text-[15px] font-medium text-white disabled:opacity-40">Buy Now</button>
        </div>
      </div>
    </>
  );
}
