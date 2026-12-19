import Link from 'next/link';
import { allSlim, CATEGORIES, shortTitle } from '@/lib/catalog';
import { img, inr } from '@/lib/format';
import ProductRow from '@/components/ProductRow';

const TRUST = ['12+3 Months Warranty', 'GST Billing', 'Free Express Delivery*', '7-day Replacement'];
const LIFESTYLE: [string, string, string][] = [
  ['Gym', 'gym', 'linear-gradient(135deg,#db1313,#400)'],
  ['Gaming', 'gaming', 'linear-gradient(135deg,#0a3fa8,#001133)'],
  ['Travel', 'travel', 'linear-gradient(135deg,#1a2024,#555)'],
  ['Party', 'party', 'linear-gradient(135deg,#7a0a8a,#220033)'],
];

export default function Home() {
  const all = allSlim().filter(p => p.image && p.available);
  const byDisc = [...all].sort((a, b) => b.discount - a.discount);
  const exclusive = byDisc.filter(p => p.price >= 500 && !/cover|silicone|cable|skin/i.test(p.title)).slice(0, 12);
  const topDeals = byDisc.filter(p => p.price >= 500).slice(0, 12);
  const hot = [...all].sort((a, b) => b.rating * Math.log(b.reviews + 2) - a.rating * Math.log(a.reviews + 2)).slice(0, 12);
  const best = all.filter(p => p.category === 'true-wireless-earbuds').sort((a, b) => b.reviews - a.reviews).slice(0, 12);
  const sellers = [...all].sort((a, b) => b.reviews - a.reviews).slice(0, 12);

  // hero: 3 top discounted products from distinct categories
  const seen = new Set<string>();
  const hero = byDisc.filter(p => p.price >= 500 && !seen.has(p.category) && seen.add(p.category)).slice(0, 3);
  const heroText = ['Plug Into Nirvana', 'Mega Savings On boAt', 'Sound That Moves You'];

  const tiles = CATEGORIES.map(c => ({ ...c, p: all.filter(p => p.category === c.handle).sort((a, b) => b.reviews - a.reviews)[0] }));

  return (
    <>
      <section className="bg-black">
        <div className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
          {hero.map((p, i) => (
            <Link key={p.id} href={`/products/${p.handle}`} className="relative block w-full shrink-0 snap-center bg-black text-white">
              <div className="container-boat flex min-h-[260px] items-center justify-between gap-4 py-6 md:min-h-[420px]">
                <div className="max-w-[55%] md:max-w-md">
                  <p className="text-xs font-bold uppercase tracking-widest text-brand md:text-sm">Up to {Math.round(p.discount)}% off</p>
                  <h1 className="mt-2 text-2xl font-extrabold leading-tight md:text-5xl">{heroText[i]}</h1>
                  <p className="mt-2 line-clamp-2 text-sm text-white/80 md:text-base">{shortTitle(p.title)} at just {inr(p.price)}</p>
                  <span className="mt-4 inline-block rounded-[8px] bg-brand px-5 py-2.5 text-sm font-bold md:px-7">Shop Now</span>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(p.image, 700)} alt={shortTitle(p.title)} className="h-40 w-40 rounded-[10px] object-cover md:h-[380px] md:w-[380px]" loading={i === 0 ? 'eager' : 'lazy'} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="container-boat grid grid-cols-2 gap-3 py-4 text-center text-xs font-bold md:grid-cols-4 md:text-sm">
          {TRUST.map(t => <div key={t} className="rounded-[8px] bg-[#f4f4f4] px-2 py-3">{t}</div>)}
        </div>
      </section>

      <section className="container-boat py-6 md:py-8">
        <h2 className="mb-4 text-xl font-extrabold md:text-2xl">Shop by Category</h2>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-5">
          {tiles.map(t => (
            <Link key={t.handle} href={`/collections/${t.handle}`} className="group overflow-hidden rounded-[10px] border border-line bg-white text-center">
              <div className="aspect-square overflow-hidden bg-[#f4f4f4]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {t.p && <img src={img(t.p.image, 300)} alt={t.label} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />}
              </div>
              <div className="px-1 py-2 text-[11px] font-bold md:text-sm">{t.label}</div>
            </Link>
          ))}
        </div>
      </section>

      <ProductRow title="Exclusive Offers" items={exclusive} href="/search?q=" />
      <ProductRow title="Top Deals" items={topDeals} href="/search?q=" />
      <ProductRow title="Hot Picks For You" items={hot} href="/search?q=" />
      <ProductRow title="Best Of boAt" items={best} href="/collections/true-wireless-earbuds" />

      <section className="container-boat py-6 md:py-8">
        <h2 className="mb-4 text-xl font-extrabold md:text-2xl">Shop by Lifestyle</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {LIFESTYLE.map(([label, q, bg]) => (
            <Link key={q} href={`/search?q=${q}`} style={{ background: bg }} className="flex aspect-[4/3] items-end rounded-[10px] p-4 text-white">
              <span className="text-lg font-extrabold md:text-2xl">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      <ProductRow title="Best Sellers" items={sellers} href="/search?q=" />
    </>
  );
}
