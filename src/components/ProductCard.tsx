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

export default function ProductCard({ p }: { p: Slim }) {
  const wl = useWishlist();
  const on = wl.has(p.id);
  const chip = chipFor(p);
  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-[#e8eaed] bg-white transition-shadow hover:shadow-[0_4px_14px_rgba(0,0,0,0.10)]">
      <Link href={`/products/${p.handle}`} className="flex h-full flex-col">
        <div className="relative aspect-square overflow-hidden bg-[#f4f4f4]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img(p.image, 400)} alt={shortTitle(p.title)} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
          {chip && <span className="absolute bottom-2 left-2 rounded bg-black/80 px-2 py-0.5 text-[10px] font-semibold text-white">{chip}</span>}
          {!p.available && <span className="absolute left-2 top-2 rounded bg-white px-2 py-0.5 text-[10px] font-bold text-muted">Sold out</span>}
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-3">
          <div className="flex items-center gap-2">
            {p.rating > 0 && (
              <span className="inline-flex items-center gap-1 rounded bg-black px-1.5 py-0.5 text-[11px] font-semibold text-white">
                <span>{p.rating.toFixed(1)}</span><span className="text-[#fcc50b]">&#9733;</span><span className="text-white/60">|</span><span>{p.reviews}</span>
              </span>
            )}
          </div>
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-ink">{shortTitle(p.title)}</h3>
          <div className="mt-auto flex items-center gap-x-2 border-t border-dotted border-[#c9ced3] pt-2">
            <span className="text-lg font-bold leading-6 text-ink">{inr(p.price)}</span>
            <span className="flex flex-col leading-tight">
              {p.mrp > p.price && <span className="text-[10px] text-[#868c91] line-through">{inr(p.mrp)}</span>}
              {p.discount > 0 && <span className="text-[11px] font-bold text-[#159947]">{Math.round(p.discount)}% off</span>}
            </span>
            {p.colors > 1 && <span className="ml-auto flex items-center text-[11px] font-semibold text-muted"><span className="h-4 w-4 rounded-full bg-black ring-2 ring-white" /><span className="-ml-1.5 h-4 w-4 rounded-full bg-brand ring-2 ring-white" />+{p.colors - 1}</span>}
          </div>
        </div>
      </Link>
      <button type="button" aria-label={on ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={on} onClick={() => wl.toggle(p.id)} className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow">
        <svg width="18" height="18" viewBox="0 0 24 24" fill={on ? '#db1313' : 'none'} stroke={on ? '#db1313' : '#1a2024'} strokeWidth="2"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6.5 5.5 5.5 0 0 1 21.5 12c-2.5 4.5-9.5 9-9.5 9z" /></svg>
      </button>
    </div>
  );
}
