import Link from 'next/link';
import { SEO, SHOP, HELP, COMPANY } from '@/components/footer/data';

const seoHref = (t: string) => `/search?q=${encodeURIComponent(t)}`;
const SOCIAL: [string, string][] = [
  ['Facebook', 'M14 8V6.5c0-.8.2-1.2 1.3-1.2H17V2h-2.6C11.4 2 10 3.7 10 6.2V8H8v3.3h2V22h4V11.3h2.7L17 8z'],
  ['X', 'M3 3l7.2 9.6L3.3 21H5l6-6.6L16 21h5l-7.6-10.2L20 3h-1.6l-5.5 6L8.5 3H3zm3.1 1.3h1.3L18 19.7h-1.3z'],
  ['Instagram', 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.5-2.2a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z'],
  ['YouTube', 'M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z'],
  ['LinkedIn', 'M4 9h4v12H4zM6 3a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 6 3zm5 6h3.8v1.7c.6-1 1.9-2 3.9-2 4 0 4.3 2.7 4.3 6V21h-4v-5.5c0-1.4 0-3-1.9-3s-2.1 1.4-2.1 2.9V21h-4z'],
];

function List({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div>
      <p className="mb-4 text-base font-bold text-[#1a2024]">{title}</p>
      <ul className="space-y-2.5 text-sm text-[#4e5358]">{items.map(([l, h]) => <li key={l}><Link href={h} className="hover:text-brand">{l}</Link></li>)}</ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="mt-10 bg-white pb-12 text-black">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="grid gap-8 py-8 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <p className="mb-3 text-base font-bold text-[#1a2024]">Subscribe to our email alerts!</p>
            <form action="#" className="flex max-w-sm items-center rounded-full bg-[#f4f5f7] px-4">
              <input type="email" required placeholder="Enter your email" className="min-w-0 flex-1 bg-transparent py-3 text-sm text-black outline-none placeholder:text-[#4e5358]" />
              <button type="submit" aria-label="Subscribe" className="text-lg font-bold">&rarr;</button>
            </form>
          </div>
          <List title="Shop" items={SHOP} />
          <List title="Help" items={HELP} />
          <List title="Company" items={COMPANY} />
        </div>
      </div>
      <div className="bg-[#e7f0f5]">
        <div className="mx-auto max-w-[1440px] px-5 pt-12 md:px-[69px]">
          <div className="grid md:grid-cols-3">
            {SEO.map((col, i) => (
              <div key={i} className="min-w-0 md:px-0">
                {col.map(g => (
                  <div key={g.title} className="mb-10">
                    <p className="mb-[18px] text-base font-bold text-[#1a2024]">{g.title}</p>
                    {g.blocks.map(b => (
                      <div key={b.sub} className="mb-3">
                        <p className="mb-1.5 text-sm font-medium text-[#1a2024]">{b.sub}</p>
                        <ul className="space-y-0.5">{b.links.map(l => <li key={l} className="text-xs font-normal text-[#868c91]"><Link href={seoHref(l)} className="hover:text-brand">{l}</Link></li>)}</ul>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto flex max-w-[1440px] flex-col items-center px-5 pb-4 pt-6 text-center">
          <div className="flex items-center gap-6">
            <p className="text-base text-[#293036]">Let&apos;s get social</p>
            {SOCIAL.map(([n, d]) => <a key={n} href="#" aria-label={n} className="text-[#1a2024]"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d={d} /></svg></a>)}
          </div>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-4 text-xs text-black">
            {['Privacy Policy', 'Terms of Use', 'Warranty Policy', 'D2D Paid Repair Service Policy'].map((l, i) => <li key={l}>{i > 0 && <span className="mr-4">&bull;</span>}<Link href="/" className="hover:text-brand">{l}</Link></li>)}
          </ul>
          <p className="mt-6 text-xs text-[#a7afb7]">&copy; 2026 Imagine Marketing Limited. All Rights Reserved.</p>
          <p className="mt-5 max-w-[660px] text-xs leading-5 text-[#a7afb7]">For queries contact us: Manager, Imagine Marketing Limited Unit no. 204 &amp; 205, 2nd floor, D-wing &amp; E-wing, Corporate Avenue, Andheri Ghatkopar Link Road, Mumbai, Maharashtra-400093, India</p>
        </div>
      </div>
    </footer>
  );
}
