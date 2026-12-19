'use client';
import Link from 'next/link';
import type { Slim } from '@/lib/types';
import { inr, img } from '@/lib/format';
import { useWishlist } from '@/components/Providers';

const shortTitle = (t: string) => t.split('|')[0].trim();

function chipFor(p: Slim): string | null {
  const m = p.title.match(/(\d+)\s*(?:H|Hours?|Hrs?)\s*Playback/i);
  if (m) return `${m[1]} Hours Playback`;
  const d = p.title.match(/(\d+)\s*Days?\s*(?:Battery|Backup)/i);
  if (d) return `${d[1]} Days Battery`;
  if (/ENx|calling/i.test(p.title) || p.tags.some(t => /calling/i.test(t))) return 'BT Calling';
  const w = p.title.match(/(\d+)\s*W\b/);
  if (w) return `${w[1]}W Output`;
  return null;
}

/** short feature pills from the part of the title after the first "|" (the real card shows 2-3 of these) */
function featuresFor(p: Slim): string[] {
  const rest = p.title.split('|').slice(1).join(',');
  return rest.split(/,|&|\bwith\b|\bwith\b|\+|\|/i).map(s => s.trim()).filter(s => s.length >= 4 && s.length <= 24).slice(0, 3);
}

export default function ProductCard({ p, list = false }: { p: Slim; list?: boolean }) {
  const wl = useWishlist();
  const on = wl.has(p.id);
  const chip = chipFor(p) ?? (p.tags.some(t => /newlaunch/i.test(t)) ? 'New Launch' : null);
  const feats = featuresFor(p);
  const href = `/products/${p.handle}`;
  const off = Math.round(p.discount);
  return (
    <div className={`group relative flex h-full flex-col overflow-hidden rounded-lg border border-[#e8eaed] bg-white transition-shadow duration-200 hover:shadow-[0_4px_14px_rgba(0,0,0,0.10)] ${list ? 'md:flex-row md:gap-x-4 md:p-1.5' : ''}`}>
      {/* image + yellow feature strip */}
      <Link href={href} aria-label={shortTitle(p.title)} className={`relative block shrink-0 overflow-hidden bg-[#f4f4f4] ${list ? 'md:w-[160px] md:self-start md:rounded-md' : ''}`}>
        <div className="relative aspect-square">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img(p.image, 400)} alt={shortTitle(p.title)} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
          {!p.available && <span className="absolute left-2 top-2 rounded bg-white px-2 py-0.5 text-[10px] font-bold text-muted">Sold out</span>}
        </div>
        {chip && <span className={`block bg-[#fcc50b] px-1 py-1 text-center text-[11px] font-semibold leading-4 text-black ${list ? 'md:text-xs' : ''}`}>{chip}</span>}
      </Link>
      <div className={`flex min-w-0 flex-1 flex-col gap-1.5 px-3 pb-3 pt-3 ${list ? 'md:p-0 md:pt-1' : ''}`}>
        {p.rating > 0 ? (
          <span className="inline-flex w-fit items-center gap-1 text-xs"><span className="text-[#f5a623]">&#9733;</span><b className="font-medium">{p.rating.toFixed(1)}</b><span className="text-[#b5bbc0]">|</span><span>{p.reviews}</span><span aria-hidden className="inline-block h-3 w-3 rounded-full bg-[#1fa971]" /></span>
        ) : (
          <span className="inline-flex w-fit items-center gap-1 text-xs"><span className="text-[#f5a623]">&#9733;</span>Be first to review</span>
        )}
        <Link href={href}><h3 className={`line-clamp-2 text-sm font-semibold leading-5 text-ink ${list ? 'md:min-h-[2.5rem] md:text-base' : ''}`}>{shortTitle(p.title)}</h3></Link>
        <div className="mt-auto flex flex-wrap items-center gap-x-2">
          <span className="text-lg font-bold leading-6 text-ink">{inr(p.price)}</span>
          {p.mrp > p.price && <span className="text-[11px] text-[#868c91] line-through">{inr(p.mrp)}</span>}
          {off > 0 && <span className="text-[11px] font-bold text-[#159947]">{off}% off</span>}
          {p.colors > 1 && <span className="ml-auto flex items-center text-[11px] font-semibold text-muted"><span className="h-4 w-4 rounded-full bg-black ring-2 ring-white" /><span className="-ml-1.5 h-4 w-4 rounded-full bg-brand ring-2 ring-white" />+{p.colors - 1}</span>}
        </div>
        {feats.length > 0 && <div className={`hidden flex-wrap gap-1.5 ${list ? 'md:flex' : ''}`}>{feats.slice(0, 2).map(f => <span key={f} className="rounded border border-[#e3e6e9] px-2 py-0.5 text-[11px] text-[#868c91]">{f}</span>)}</div>}
      <Link href={href} className={`mt-1 block rounded-md py-2 text-center text-[15px] font-medium transition-[background-color,transform] duration-200 active:scale-[.98] motion-reduce:transition-none ${p.available ? 'bg-[#1a2024] text-white hover:bg-black' : 'bg-[#d5d9dc] text-[#5b656b]'}`}>{p.available ? 'View Product' : 'Sold Out'}</Link>
      </div>
      <button type="button" aria-label={on ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={on} onClick={() => wl.toggle(p.id)} className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow transition-transform duration-150 hover:scale-110 active:scale-90 motion-reduce:transition-none ${list ? 'md:left-[124px] md:right-auto md:top-2.5 md:h-7 md:w-7' : ''}`}>
        <svg key={on ? 'on' : 'off'} className={on ? 'bo-pop' : ''} width="16" height="16" viewBox="0 0 24 24" fill={on ? '#db1313' : 'none'} stroke={on ? '#db1313' : '#1a2024'} strokeWidth="2"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6.5 5.5 5.5 0 0 1 21.5 12c-2.5 4.5-9.5 9-9.5 9z" /></svg>
      </button>
    </div>
  );
}
