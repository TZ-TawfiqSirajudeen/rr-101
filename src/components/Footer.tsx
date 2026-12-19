import Link from 'next/link';
import { CATEGORIES } from '@/lib/catalog';

const support = [['Track Your Order', '/account'], ['Shipping Policy', '/'], ['Cancellation & Return', '/'], ['Warranty Policy', '/'], ['FAQs', '/'], ['Contact Us', '/']];
const company = [['About Us', '/'], ['Careers', '/'], ['Blogs', '/'], ['Corporate Orders', '/'], ['Gifting Store', '/'], ['Store Locator', '/']];

export default function Footer() {
  return (
    <footer className="mt-10 bg-black text-white">
      <div className="border-b border-white/15">
        <div className="container-boat flex flex-col gap-4 py-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-extrabold">Join the boAthead family</h3>
            <p className="text-sm text-white/70">Subscribe for launches, offers and more.</p>
          </div>
          <form className="flex w-full max-w-md gap-2" action="#">
            <input type="email" required placeholder="Enter your email" className="min-w-0 flex-1 rounded-[8px] bg-white px-4 py-2.5 text-sm text-ink outline-none" />
            <button type="submit" className="rounded-[8px] bg-brand px-5 py-2.5 text-sm font-bold">Subscribe</button>
          </form>
        </div>
      </div>
      <div className="container-boat grid grid-cols-2 gap-8 py-10 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <div className="text-xl font-extrabold">boAt Lifestyle</div>
          <p className="mt-2 text-sm text-white/70">Plug into Nirvana. India&apos;s leading audio and wearables brand.</p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide">Categories</h4>
          <ul className="space-y-2 text-sm text-white/70">{CATEGORIES.map(c => <li key={c.handle}><Link href={`/collections/${c.handle}`} className="hover:text-white">{c.label}</Link></li>)}</ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide">Support</h4>
          <ul className="space-y-2 text-sm text-white/70">{support.map(([l, h]) => <li key={l}><Link href={h} className="hover:text-white">{l}</Link></li>)}</ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide">Company</h4>
          <ul className="space-y-2 text-sm text-white/70">{company.map(([l, h]) => <li key={l}><Link href={h} className="hover:text-white">{l}</Link></li>)}</ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="container-boat flex flex-col gap-2 py-5 text-xs text-white/70 md:flex-row md:justify-between">
          <span>12+3 Months Warranty &nbsp;|&nbsp; GST Billing &nbsp;|&nbsp; Free Express Delivery* &nbsp;|&nbsp; 7-day Replacement</span>
          <span>&copy; 2026 Imagine Marketing Limited. All rights reserved. (Rebuild for demo)</span>
        </div>
      </div>
    </footer>
  );
}
