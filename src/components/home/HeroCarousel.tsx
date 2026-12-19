'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export type HeroSlide = { href: string; d: string; m: string; alt: string };

/*
 * Motion measured on the real site (MultiCarousel): the track slides with
 * `transition: .5s ease all` (translateX by 100% per slide), autoplay every 5000ms,
 * loops forever (a clone of slide 1 is appended). Dots: 4px, active one is a 10px pill
 * with a white progress bar (scaleX 0 -> 1, 5s ease-in-out); arrows are 40px #1a2024 circles.
 */
export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const n = slides.length;
  const [i, setI] = useState(0); // 0..n (n = clone of slide 0)
  const [anim, setAnim] = useState(true);
  const [paused, setPaused] = useState(false);
  const touch = useRef<number | null>(null);
  const real = i % n;

  const next = useCallback(() => { setAnim(true); setI(v => (v >= n ? v : v + 1)); }, [n]);
  const go = useCallback((k: number) => {
    setAnim(true);
    setI(v => {
      if (k === n) return v >= n - 1 ? n : v + 1; // forward from last
      if (k < 0) return v <= 0 ? -1 : v - 1; // backwards from first
      return k;
    });
  }, [n]);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(next, 5000);
    return () => clearInterval(t);
  }, [paused, next]);

  // jump (without animation) once we reach the clone, or step back from the first slide
  useEffect(() => {
    if (i === -1) {
      setAnim(false); setI(n);
      const r = requestAnimationFrame(() => requestAnimationFrame(() => { setAnim(true); setI(n - 1); }));
      return () => cancelAnimationFrame(r);
    }
  }, [i, n]);
  const onEnd = (e: React.TransitionEvent) => { if (e.target === e.currentTarget && i === n) { setAnim(false); setI(0); requestAnimationFrame(() => requestAnimationFrame(() => setAnim(true))); } };

  const view = i < 0 ? n : i;
  const list = [...slides, slides[0]];

  return (
    <section
      className="relative mx-[10px] mt-[10px] mb-[10px] overflow-hidden rounded-2xl md:mx-0 md:mt-0 md:mb-0 md:rounded-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={e => { touch.current = e.touches[0].clientX; setPaused(true); }}
      onTouchEnd={e => {
        if (touch.current !== null) {
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 40) go(real + (dx < 0 ? 1 : -1));
        }
        touch.current = null; setPaused(false);
      }}
      aria-roledescription="carousel"
    >
      <div
        className={`flex will-change-transform motion-reduce:!transition-none ${anim ? 'transition-transform duration-500 ease-[ease]' : ''}`}
        style={{ transform: `translate3d(-${view * 100}%,0,0)` }}
        onTransitionEnd={onEnd}
      >
        {list.map((s, k) => (
          <Link key={s.href + k} href={s.href} className="block w-full shrink-0 bg-black" aria-hidden={k % n !== real || k === n} tabIndex={k === real ? 0 : -1} draggable={false}>
            <picture>
              <source media="(min-width: 769px)" srcSet={s.d} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.m} alt={k === n ? '' : s.alt} draggable={false} loading={k === 0 ? 'eager' : 'lazy'} className="aspect-[370/247] w-full object-cover md:aspect-[1440/602]" />
            </picture>
          </Link>
        ))}
      </div>
      <button type="button" aria-label="Previous banner" onClick={() => go(real - 1)} className="absolute left-[25px] top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#1a2024] text-white transition-colors duration-150 ease-in-out hover:bg-black md:flex">
        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M8 1 2 8l6 7" /></svg>
      </button>
      <button type="button" aria-label="Next banner" onClick={() => go(real + 1)} className="absolute right-[25px] top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#1a2024] text-white transition-colors duration-150 ease-in-out hover:bg-black md:flex">
        <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m2 1 6 7-6 7" /></svg>
      </button>
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-[7px] rounded-[20px] bg-white/[0.32] p-1 md:bottom-[30px]">
        {slides.map((_, k) => (
          <button key={k} type="button" aria-label={`Slide ${k + 1}`} aria-current={k === real} onClick={() => go(k)}
            className={`relative h-1 shrink-0 overflow-hidden rounded-full p-[.5px] transition-all duration-300 ${k === real ? 'w-[10px] bg-black/70' : 'w-1 bg-black'}`}>
            {k === real && <span key={`${i}-${paused}`} className={`bo-dot-fill block h-full w-full rounded-full bg-white ${paused ? 'is-paused' : ''}`} />}
          </button>
        ))}
      </div>
    </section>
  );
}
