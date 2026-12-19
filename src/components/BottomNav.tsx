'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const I = (d: string) => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const ITEMS: [string, string, string][] = [
  ['Home', '/', 'M3 11 12 3l9 8v10h-6v-6H9v6H3z'],
  ['Categories', '/collections/true-wireless-earbuds', 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],
  ['Rewards', '/account', 'M3 8h18v4H3zM5 12h14v9H5zM12 8v13M12 8S9 8 8.5 6 10.5 3.5 12 8zM12 8s3 0 3.5-2S13.5 3.5 12 8z'],
  ['Personalisation', '/search?q=personalized', 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4'],
  ['Chat', '/search?q=', 'M21 12a8 8 0 0 1-11.7 7.1L3 21l1.9-6.1A8 8 0 1 1 21 12z'],
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-40 flex h-[62px] items-center justify-around border-t border-black/10 bg-white shadow-[0_-2px_8px_rgba(0,0,0,0.08)] md:hidden">
      {ITEMS.map(([label, href, d]) => {
        const active = label === 'Home' && path === '/';
        return (
          <Link key={label} href={href} className={`flex flex-1 flex-col items-center gap-0.5 pt-1 text-[11px] ${active ? 'font-bold text-black' : 'font-medium text-ink/80'} ${label === 'Rewards' ? 'text-brand' : ''}`}>
            {I(d)}
            <span className={active ? 'border-b-2 border-brand leading-[14px]' : 'leading-[14px]'}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
