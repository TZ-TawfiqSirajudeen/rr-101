'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AssistantSearch from '@/components/AssistantSearch';
import { useAuth, useCart, useWishlist } from '@/components/Providers';

import { MEGA, MORE, CHIPS, megaHref, megaImg } from '@/components/header/data';
const MSGS = ['xmas', 'boathead'];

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
  const [mobCat, setMobCat] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 40); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);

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
    <header style={{ ['--hh' as string]: scrolled ? '80px' : '83px' }} className="sticky top-0 z-40 bg-black text-white md:bg-white md:text-black md:shadow-[0_1px_0_#e5e7eb]">
      <div className="h-[38px] bg-[#eff4f7] text-center text-[11px] font-normal text-ink md:text-xs">
        <Link href="/search?q=prepaid" className="flex h-full items-center justify-center truncate px-3 transition-opacity">{msg === 0 ? <span>Get additional 5% off on Prepaid Orders | Code: <b>XMAS26</b> | <u>Shop Now</u></span> : <span>Get Extra 5% Off On Prepaid Orders | Code: <b>BOATHEAD</b> | <u>Shop Now!</u></span>}</Link>
      </div>
      <div className="mx-auto flex h-[57px] max-w-[1440px] items-center gap-3 px-4 md:h-[var(--hh)] md:gap-6 md:px-10">
        <button type="button" aria-label="Menu" className="md:hidden" onClick={() => setMobile(v => !v)}><Icon d={mobile ? "M5 5l14 14M19 5L5 19" : "M3 6h18M3 12h18M3 18h18"} /></button>
        <Link href="/" aria-label="boAt Lifestyle" className="text-[26px] font-semibold leading-none tracking-tight md:text-[37px]" onClick={closeAll}>bo<span className="text-brand">A</span>t</Link>

        <nav className="relative hidden items-center gap-8 whitespace-nowrap text-base font-normal md:ml-[38px] md:flex" onMouseLeave={() => setMenu(null)}>
          <div onMouseEnter={() => setMenu('cat')}>
            <button type="button" className="inline-flex items-center gap-1 py-5 hover:font-bold" onClick={() => setMenu(menu === 'cat' ? null : 'cat')}>Categories <span className="text-[10px]">&#9662;</span></button>
            {menu === 'cat' && (
              <div className="fixed left-[3vw] right-[3vw] top-[121px] flex flex-wrap bg-white px-5 py-5 shadow-[0_8px_16px_rgba(0,0,0,0.12)]">
                {MEGA.map(([l, h, im]) => (
                  <Link key={l} href={megaHref(l, h)} onClick={closeAll} className="flex min-h-16 w-[18vw] items-center gap-2 text-xs font-medium tracking-[-0.48px] text-ink hover:font-bold">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={megaImg(im)} alt="" width={50} height={50} loading="lazy" className="h-[50px] w-[50px] object-contain" />
                    <p>{l}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link href="/search?q=personalized" className="hover:text-brand">boAt Personalisation</Link>
          <Link href="/search?q=corporate" className="hover:text-brand">Corporate Orders</Link>
          <Link href="/search?q=gift" className="hover:text-brand">Gifting Store</Link>
          <div onMouseEnter={() => setMenu('more')}>
            <button type="button" className="inline-flex items-center gap-1 py-5 hover:text-brand" onClick={() => setMenu(menu === 'more' ? null : 'more')}>More <span className="text-[10px]">&#9662;</span></button>
            {menu === 'more' && (
              <div className="absolute left-1/2 top-full w-56 -translate-x-1/2 bg-white py-2 shadow-[0_8px_16px_rgba(0,0,0,0.12)]">
                {MORE.map(([l, h]) => <Link key={l} href={h} onClick={closeAll} className="block px-4 py-2 text-sm font-medium text-ink hover:font-bold">{l}</Link>)}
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
            <span className="hidden">{user ? greet : <>Hi boAthead! <span className="text-white/70 md:text-black/60">Login</span></>}</span>
          </Link>
          <button type="button" aria-label="Cart" onClick={cart.openDrawer} className="relative hover:text-brand">
            <Icon d="M6 6h15l-1.5 9h-12zM6 6 5 3H2M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
            {cart.count > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold">{cart.count}</span>}
          </button>
        </div>
      </div>

      {search && (
        <div className="fixed inset-0 z-50 bg-black/40" onClick={closeSearch}>
          <div onClick={e => e.stopPropagation()} className="absolute left-0 right-0 top-[38px] max-h-[calc(100vh-60px)] overflow-y-auto bg-white p-4 text-ink md:left-auto md:top-[59px] md:w-[310px] md:right-[calc(max(0px,(100vw-1440px)/2)_+_120px)] md:rounded-[20px] md:p-0">
            <div className="flex items-center gap-2 md:[&_input]:bg-[#f4f5f7]">
              <div className="min-w-0 flex-1"><AssistantSearch onNavigate={closeSearch} /></div>
              <button type="button" aria-label="Close search" onClick={closeSearch} className="px-2 text-2xl leading-none md:hidden">&times;</button>
            </div>
            <h3 className="mb-2 mt-3 text-base font-medium text-ink md:px-[10px]">Most Searched And Bought</h3>
            <div className="grid grid-cols-2 pb-4 md:px-[10px]">
              {CHIPS.map(([l, h, im]) => (
                <Link key={l} href={h} onClick={closeSearch} className="flex min-h-[60px] items-center gap-2 text-xs font-medium text-ink hover:font-bold">
                  {im ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={megaImg(im)} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 rounded-full object-contain" /> : <span className="h-10 w-10 rounded-full bg-[#f4f5f7]" />}
                  <span>{l}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {mobile && (
        <div className="fixed inset-x-0 bottom-0 top-[95px] z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={closeAll} />
          <aside className="absolute left-0 top-0 h-full w-[93%] overflow-y-auto bg-white p-[10px] text-ink">
            <div className="rounded-lg border border-line bg-[#fafbfc]">
              <button type="button" className="flex w-full items-center justify-between px-4 py-4 text-left text-base font-medium" onClick={() => setMobCat(v => !v)}>Categories <span className="text-2xl leading-none text-[#4e5358]">{mobCat ? '\u2212' : '+'}</span></button>
              {mobCat && (
                <div className="grid grid-cols-3 gap-y-5 px-3 pb-3 pt-2">
                  {MEGA.slice(0, 9).map(([l, h, im]) => (
                    <Link key={l} href={megaHref(l, h)} onClick={closeAll} className="flex flex-col items-center gap-2 text-center text-xs font-medium">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={megaImg(im)} alt="" width={60} height={60} loading="lazy" className="h-[60px] w-[60px] object-contain" />
                      <span>{l}</span>
                    </Link>
                  ))}
                  <Link href="/search?q=" onClick={closeAll} className="col-span-3 pt-1 text-center text-sm font-bold text-[#2d5ca8]">Expand More &#8595;</Link>
                </div>
              )}
            </div>
            {[['boAt Personalisation', '/search?q=personalized'], ['Corporate Orders', '/search?q=corporate'], ['Gifting Store', '/search?q=gift']].map(([l, h]) => (
              <Link key={l} href={h} onClick={closeAll} className="flex items-center justify-between px-3 py-4 text-base font-semibold">{l}<span className="text-xl text-[#4e5358]">&#8250;</span></Link>
            ))}
            <details className="px-3">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-base font-semibold">More <span className="text-2xl font-normal text-[#4e5358]">+</span></summary>
              {MORE.map(([l, h]) => <Link key={l} href={h} onClick={closeAll} className="block py-2.5 text-sm">{l}</Link>)}
            </details>
            <Link href="/wishlist" onClick={closeAll} className="block px-3 py-4 text-base font-semibold">Wishlist</Link>
            <Link href={user ? '/account' : '/login'} onClick={closeAll} className="block px-3 py-4 text-base font-semibold">{user ? greet : 'Hi boAthead! Login'}</Link>
          </aside>
        </div>
      )}
    </header>
  );
}
