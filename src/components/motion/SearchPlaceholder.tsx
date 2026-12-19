'use client';
import { useEffect, useState } from 'react';

// Real boat-lifestyle.com: label text `Search <b>"Word"</b>`, swapped every 3000ms;
// each word slides up from translateY(100%) -> 0 in 300ms, is shown until 2200ms,
// then slides out to translateY(-100%) in 300ms and stays hidden until the next tick.
const WORDS = ['Smartwatches', 'Speakers', 'Earphones', 'Earbuds', 'Headphones', 'Neckbands', 'Soundbars', 'Trimmers'];

export default function SearchPlaceholder({ className = '' }: { className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI(v => (v + 1) % WORDS.length), 3000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className={`relative block h-[22.5px] overflow-hidden whitespace-nowrap leading-[22.5px] ${className}`} aria-hidden>
      <span key={i} className="bo-ph block">Search<b className="font-bold"> &quot;{WORDS[i]}&quot;</b></span>
    </span>
  );
}
