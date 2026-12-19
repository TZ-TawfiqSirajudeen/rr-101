'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AssistantSearch from '@/components/AssistantSearch';
import { useAuth, useCart, useWishlist } from '@/components/Providers';

const CATS = [
  ['true-wireless-earbuds', 'True Wireless Earbuds'], ['smart-watches', 'Smart Watches'], ['wireless-neckbands', 'Wireless Neckbands'],
  ['headphones', 'Wireless Headphones'], ['wireless-speakers', 'Wireless Speakers'], ['soundbars', 'Soundbars'],
  ['wired-earphones', 'Wired Earphones'], ['power-banks', 'Power Banks'], ['chargers-cables', 'Chargers and Cables'], ['trimmers', 'Trimmers'],
];
const MORE = [['Daily Deals', '/search?q=deal'], ['Installation Services', '/'], ['Blogs', '/'], ['Refer & Earn', '/'], ['Careers', '/'], ['Store Locator', '/'], ['Track Your Order', '/account']];
const CHIPS: [string, string][] = [
  ['True Wireless', '/collections/true-wireless-earbuds'], ['Earphones', '/collections/wired-earphones'], ['Personalized Products', '/search?q=personalized'],
  ['Smart Watches', '/collections/smart-watches'], ['Nirvana', '/search?q=nirvana'], ['Wireless Neckbands', '/collections/wireless-neckbands'],
  ['Bluetooth Speakers', '/collections/wireless-speakers'], ['Headphones', '/collections/headphones'], ['Powerbanks', '/collections/power-banks'],
  ['Dashcams', '/search?q=dashcam'], ['Projectors', '/search?q=projector'], ['Trimmers', '/collections/trimmers'], ['Wired', '/collections/wired-earphones'], ['Soundbars', '/collections/soundbars'],
];
const MSGS = ['Get Extra 5% Off On Prepaid Orders | Code: BOATHEAD | Shop Now!', 'Get additional 5% off on Prepaid Orders | Code: XMAS26 | Shop Now'];

const Icon = ({ d, size = 22 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

export default function Header() {
  const { user } = useAuth();
  const cart = useCart();
  const wl = useWishlist();
  const [msg, setMsg] = useState(0);
  const [menu, setMenu] = useState<null | 'cat' | 'more'>(null);
  const [search, setSearch] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [mobCat, setMobCat] = useState(false);

  useEffect(() => { const t = setInterval(() => setMsg(m => (m + 1) % MSGS.length), 4000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setSearch(false); setMobile(false); setMenu(null); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const closeSearch = () => setSearch(false);
  const closeAll = () => { setMobile(false); setMenu(null); };
  const greet = user ? `Hi ${user.name?.split(' ')[0] || 'boAthead'}!` : 'Hi boAthead!';

  return (
    <header className="sticky top-0 z-40 bg-black text-white md:bg-white md:text-black md:shadow-[0_1px_0_#e5e7eb]">
      <div className="h-[38px] bg-[#eff4f7] text-center text-[11px] font-normal text-ink md:text-xs">
        <Link href="/search?q=prepaid" className="flex h-full items-center justify-center truncate px-3 transition-opacity">{MSGS[msg]}</Link>
      </div>
      <div className="mx-auto flex h-[57px] max-w-[1440px] items-center gap-3 px-4 md:h-[83px] md:gap-6 md:px-10">
        <button type="button" aria-label="Menu" className="md:hidden" onClick={() => setMobile(true)}><Icon d="M3 6h18M3 12h18M3 18h18" /></button>
        <Link href="/" aria-label="boAt Lifestyle" className="text-[26px] font-semibold leading-none tracking-tight md:text-[37px]" onClick={closeAll}>bo<span className="text-brand">A</span>t</Link>

        <nav className="relative hidden items-center gap-6 whitespace-nowrap text-base font-normal md:flex" onMouseLeave={() => setMenu(null)}>
          <div onMouseEnter={() => setMenu('cat')}>
            <button type="button" className="inline-flex items-center gap-1 py-5 hover:text-brand" onClick={() => setMenu(menu === 'cat' ? null : 'cat')}>Categories <span className="text-[10px]">&#9662;</span></button>
            {menu === 'cat' && (
              <div className="absolute left-0 top-full w-[560px] rounded-b-[10px] border border-black/10 bg-white p-5 shadow-xl">
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  {CATS.map(([h, l]) => <Link key={h} href={`/collections/${h}`} onClick={closeAll} className="text-sm font-medium text-black/80 hover:text-brand">{l}</Link>)}
                </div>
                <Link href="/search?q=" onClick={closeAll} className="mt-4 inline-block text-sm font-bold text-brand">View All</Link>
              </div>
            )}
          </div>
          <Link href="/search?q=personalized" className="hover:text-brand">boAt Personalisation</Link>
          <Link href="/search?q=corporate" className="hover:text-brand">Corporate Orders</Link>
          <Link href="/search?q=gift" className="hover:text-brand">Gifting Store</Link>
          <div onMouseEnter={() => setMenu('more')}>
            <button type="button" className="inline-flex items-center gap-1 py-5 hover:text-brand" onClick={() => setMenu(menu === 'more' ? null : 'more')}>More <span className="text-[10px]">&#9662;</span></button>
            {menu === 'more' && (
              <div className="absolute right-0 top-full w-56 rounded-b-[10px] border border-black/10 bg-white py-2 shadow-xl">
                {MORE.map(([l, h]) => <Link key={l} href={h} onClick={closeAll} className="block px-4 py-2 text-sm text-black/80 hover:text-brand">{l}</Link>)}
              </div>
            )}
          </div>
        </nav>

        <div className="ml-auto flex items-center gap-3 md:gap-5">
          <button type="button" aria-label="Search" onClick={() => setSearch(true)} className="flex items-center gap-2 hover:text-brand md:h-[41px] md:w-[312px] md:rounded-full md:bg-[#f4f5f7] md:px-3 md:text-left md:text-base md:text-[#4e5358]"><Icon d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3" /><span className="hidden md:inline">Search...</span></button>
          <Link href="/wishlist" aria-label="Wishlist" className="relative hidden hover:text-brand sm:block">
            <Icon d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6.5 5.5 5.5 0 0 1 21.5 12c-2.5 4.5-9.5 9-9.5 9z" />
            {wl.count > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold">{wl.count}</span>}
          </Link>
          <Link href={user ? '/account' : '/login'} className="flex items-center gap-1.5 whitespace-nowrap text-sm font-medium hover:text-brand">
            <Icon d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
            <span className="hidden lg:inline">{user ? greet : <>Hi boAthead! <span className="text-white/70 md:text-black/60">Login</span></>}</span>
          </Link>
          <button type="button" aria-label="Cart" onClick={cart.openDrawer} className="relative hover:text-brand">
            <Icon d="M6 6h15l-1.5 9h-12zM6 6 5 3H2M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
            {cart.count > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold">{cart.count}</span>}
          </button>
        </div>
      </div>

      {search && (
        <div className="fixed inset-0 z-50 bg-black/60" onClick={closeSearch}>
          <div className="max-h-[90vh] overflow-y-auto bg-white p-5 text-ink md:p-8" onClick={e => e.stopPropagation()}>
            <div className="container-boat">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-lg font-extrabold">Search</span>
                <button type="button" aria-label="Close search" onClick={closeSearch} className="text-2xl leading-none">&times;</button>
              </div>
              <AssistantSearch onNavigate={closeSearch} />
              <h3 className="mb-3 mt-6 text-sm font-bold">Most Searched And Bought</h3>
              <div className="flex flex-wrap gap-2">
                {CHIPS.map(([l, h]) => <Link key={l} href={h} onClick={closeSearch} className="rounded-full border border-line px-4 py-1.5 text-sm font-medium hover:border-brand hover:text-brand">{l}</Link>)}
              </div>
            </div>
          </div>
        </div>
      )}

      {mobile && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={closeAll} />
          <aside className="absolute left-0 top-0 h-full w-[82%] max-w-sm overflow-y-auto bg-black p-5">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-lg font-extrabold">boAt Lifestyle</span>
              <button type="button" aria-label="Close menu" onClick={closeAll} className="text-2xl leading-none">&times;</button>
            </div>
            <Link href={user ? '/account' : '/login'} onClick={closeAll} className="mb-4 block rounded-[8px] bg-white/10 px-4 py-3 text-sm font-semibold">{user ? greet : 'Hi boAthead! Login'}</Link>
            <button type="button" className="flex w-full items-center justify-between border-b border-white/10 py-3 text-left font-semibold" onClick={() => setMobCat(v => !v)}>Categories <span>{mobCat ? '-' : '+'}</span></button>
            {mobCat && <div className="border-b border-white/10 pb-2 pl-3">{CATS.map(([h, l]) => <Link key={h} href={`/collections/${h}`} onClick={closeAll} className="block py-2 text-sm text-white/80">{l}</Link>)}</div>}
            {[['boAt Personalisation', '/search?q=personalized'], ['Corporate Orders', '/search?q=corporate'], ['Gifting Store', '/search?q=gift'], ['Wishlist', '/wishlist'], ...MORE].map(([l, h]) => (
              <Link key={l} href={h} onClick={closeAll} className="block border-b border-white/10 py-3 font-semibold">{l}</Link>
            ))}
          </aside>
        </div>
      )}
    </header>
  );
}
