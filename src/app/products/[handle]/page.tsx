import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PdpClient from '@/components/pdp/PdpClient';
import ProductCard from '@/components/ProductCard';
import { all, byHandle, slim, CATEGORIES } from '@/lib/catalog';
import type { Product } from '@/lib/types';

type Props = { params: Promise<{ handle: string }> };

export const dynamicParams = true;
export function generateStaticParams() { return all.slice(0, 40).map(p => ({ handle: p.handle })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const p = byHandle(handle);
  return { title: p ? `${p.title.split('|')[0].trim()} | boAt Lifestyle` : 'Product not found' };
}

const clean = (t: string) => t.replace(/[-_]+/g, ' ').trim();

function specsOf(p: Product): [string, string][] {
  const rows: [string, string][] = [['Brand', p.brand || 'boAt'], ['Category', CATEGORIES.find(c => c.handle === p.category)?.label ?? p.category]];
  if (p.type) rows.push(['Product Type', p.type]);
  const features = p.tags.filter(t => t.length > 3 && t.length < 36 && !/[:]|^(all|allprod|no-|st-|meta-|mw_|sale|coupon|big\d|nofollow|boat_all|snapmint|customized|engrav|energy|importer|summer|recently)/i.test(t) && /[a-z]/i.test(t));
  if (features.length) rows.push(['Features', [...new Set(features.map(clean))].slice(0, 6).join(', ')]);
  const cc = p.tags.find(t => t.startsWith('Country Code'));
  if (cc) rows.push(['Country of Origin', cc.split(':')[1]?.trim() === 'CN' ? 'China' : cc.split(':')[1]?.trim() ?? 'India']);
  if (p.tags.some(t => /two year warranty/i.test(t))) rows.push(['Warranty', '2 Years']); else rows.push(['Warranty', '12+3 Months']);
  if (p.colorOption && p.variants.length) rows.push(['Colours', p.variants.map(v => v.option1 ?? v.title).join(', ')]);
  rows.push(['Availability', p.available ? 'In stock' : 'Out of stock']);
  return rows;
}

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const p = byHandle(handle);
  if (!p) notFound();
  const catLabel = CATEGORIES.find(c => c.handle === p.category)?.label ?? p.category;
  const related = all.filter(x => x.category === p.category && x.id !== p.id).slice(0, 8).map(slim);
  const short = p.title.split('|')[0].trim();
  const feats = p.title.includes('|') ? p.title.split('|').slice(1).join('|').split(/[,&|]/).map(s => s.trim()).filter(Boolean) : [];
  const description = `${short} from boAt, India's number 1 audio and wearables brand.${feats.length ? '\n\nHighlights: ' + feats.join(' | ') + '.' : ''}\n\nBacked by boAt's 12+3 months warranty, 7-day replacement and GST billing.`;
  return (
    <div className="px-4 pb-44 pt-4 md:px-10 md:pb-10 md:pt-8">
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[11px] text-ink/80" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand">Home</Link><span aria-hidden>&rsaquo;</span><Link href={`/collections/${p.category}`} className="hover:text-brand">{catLabel.replace(/^True /, '')}</Link><span aria-hidden>&rsaquo;</span><b className="font-semibold">{short}</b>
      </nav>
      <PdpClient key={p.id} product={p} specs={specsOf(p)} description={description} />
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-extrabold md:text-2xl">You May Also Like</h2>
          <div className="grid grid-cols-2 gap-2.5 md:gap-3.5 lg:grid-cols-4">{related.map(r => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
