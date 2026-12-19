'use client';
import { useRef } from 'react';
import Link from 'next/link';
import type { Slim } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

export default function ProductRow({ title, items, href }: { title: string; items: Slim[]; href?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * (ref.current.clientWidth * 0.8), behavior: 'smooth' });
  return (
    <section className="container-boat py-6 md:py-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-ink md:text-2xl">{title}</h2>
        <div className="flex items-center gap-2">
          {href && <Link href={href} className="text-sm font-semibold text-brand">View All</Link>}
          <button type="button" aria-label="Previous" onClick={() => scroll(-1)} className="hidden h-8 w-8 items-center justify-center rounded-full border border-line md:flex">&#8249;</button>
          <button type="button" aria-label="Next" onClick={() => scroll(1)} className="hidden h-8 w-8 items-center justify-center rounded-full border border-line md:flex">&#8250;</button>
        </div>
      </div>
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
        {items.map(p => (
          <div key={p.id} className="w-[44vw] max-w-[260px] shrink-0 snap-start sm:w-[230px] md:w-[calc((100%-48px)/4)]">
            <ProductCard p={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
