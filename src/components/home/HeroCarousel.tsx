'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export type HeroSlide = { href: string; d: string; m: string; alt: string };

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef<number | null>(null);
  const n = slides.length;
  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI(v => (v + 1) % n), 5000);
    return () => clearInterval(t);
  }, [paused, n]);

  return (
    <section
      className="relative mx-[10px] mt-[10px] mb-[10px] overflow-hidden rounded-2xl md:mx-0 md:mt-0 md:mb-0 md:rounded-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={e => { touch.current = e.touches[0].clientX; setPaused(true); }}
      onTouchEnd={e => {
        if (touch.current !== null) {
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
        }
        touch.current = null; setPaused(false);
      }}
      aria-roledescription="carousel"
    >
      <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
        {slides.map((s, k) => (
          <Link key={s.href + k} href={s.href} className="block w-full shrink-0 bg-black" aria-hidden={k !== i} tabIndex={k === i ? 0 : -1} draggable={false}>
            <picture>
              <source media="(min-width: 769px)" srcSet={s.d} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.m} alt={s.alt} draggable={false} loading={k === 0 ? 'eager' : 'lazy'} className="aspect-[370/247] w-full object-cover md:aspect-[1440/602]" />
            </picture>
          </Link>
        ))}
      </div>
      <button type="button" aria-label="Previous banner" onClick={() => go(i - 1)} className="absolute left-6 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 md:flex">
        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M8 1 2 8l6 7" /></svg>
      </button>
      <button type="button" aria-label="Next banner" onClick={() => go(i + 1)} className="absolute right-6 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 md:flex">
        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m2 1 6 7-6 7" /></svg>
      </button>
      <div className="absolute inset-x-0 bottom-3 flex justify-center gap-[6px] md:bottom-9">
        {slides.map((_, k) => (
          <button key={k} type="button" aria-label={`Slide ${k + 1}`} onClick={() => go(k)} className={`h-[6px] rounded-full transition-all ${k === i ? 'w-[14px] bg-white' : 'w-[6px] bg-white/50'}`} />
        ))}
      </div>
    </section>
  );
}
