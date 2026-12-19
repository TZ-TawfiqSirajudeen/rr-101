'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import type { Slim } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

export type RowTab = { label: string; items: Slim[] };

export default function ProductRow({ title, items, href, tabs }: { title: string; items: Slim[]; href?: string; tabs?: RowTab[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState(0);
  const shown = tabs && tabs[tab] ? tabs[tab].items : items;
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * (ref.current.clientWidth * 0.8), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const w = title.split(' ');
  const last = w.pop();
  return (
    <section className="group/row relative mx-auto max-w-[1440px] px-4 py-3 md:px-10 md:py-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-2xl font-medium leading-[29px] text-ink">{w.join(' ')}{w.length ? ' ' : ''}<b className="font-bold">{last}</b></h2>
        {href && (
          <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-bold text-ink md:text-[15px]">
            View All
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="7" cy="7" r="6.2" /><path d="M4.5 7h5M7.5 5l2 2-2 2" /></svg>
          </Link>
        )}
      </div>
      {tabs && (
        <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
          {tabs.map((t, i) => (
            <button key={t.label} type="button" onClick={() => setTab(i)} className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] transition-colors duration-200 ${i === tab ? 'bg-[#eef1f5] font-bold text-ink' : 'font-medium text-ink/60'}`}>{t.label}</button>
          ))}
        </div>
      )}
      <div className="relative">
        <button type="button" aria-label="Previous" onClick={() => scroll(-1)} className="absolute -left-5 top-[47%] z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#1a2024] text-xl text-white transition-colors duration-150 ease-in-out hover:bg-black md:flex">&#8249;</button>
        <div ref={ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-[10px] overflow-x-auto px-4 pb-2 md:mx-0 md:scroll-px-0 md:gap-3 md:px-0">
          {shown.map(p => (
            <div key={p.id} className="w-[calc((100%-20px)/3-8px)] min-w-[118px] shrink-0 snap-start md:w-[calc((100%-60px)/6)]">
              <ProductCard p={p} />
            </div>
          ))}
        </div>
        <button type="button" aria-label="Next" onClick={() => scroll(1)} className="absolute -right-5 top-[47%] z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#1a2024] text-xl text-white transition-colors duration-150 ease-in-out hover:bg-black md:flex">&#8250;</button>
      </div>
    </section>
  );
}
