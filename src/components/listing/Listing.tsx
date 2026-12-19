import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import FilterShell from './FilterShell';
import { allSlim, CATEGORIES } from '@/lib/catalog';
import { applyFilters, buildQuery, activeChips, parseParams, SORTS, PRICE_BANDS, RATINGS, DISCOUNTS, COLOR_COUNTS, PAGE_SIZE, type SP } from '@/lib/filter';

const catLabel = (h: string) => CATEGORIES.find(c => c.handle === h)?.label ?? h;
// the real site names this collection "Wireless Earbuds" and uses short pill labels
const shortLabel = (l: string) => l.replace(/^True /, '');
const pageLabel = (h: string) => shortLabel(catLabel(h));

export default function Listing({ basePath, handle, sp, title }: { basePath: string; handle: string; sp: SP; title?: string }) {
  const fixed = !!handle && handle !== 'all';
  const f = parseParams(sp, handle);
  const results = applyFilters(allSlim(), f);
  const total = results.length;
  const shown = results.slice(0, f.page * PAGE_SIZE);
  const href = (over: Record<string, string | undefined>) => basePath + buildQuery(f, fixed ? { category: undefined, ...over } : over);
  const chips = activeChips(f, catLabel, fixed);
  const crumb = fixed ? pageLabel(handle) : f.q ? 'Search' : 'All Products';
  const heading = title ?? (fixed ? pageLabel(handle) : f.q ? `Search results for "${f.q}"` : 'All Products');

  const Group = ({ name, children }: { name: string; children: React.ReactNode }) => (
    <details open className="border-b border-line py-2 md:border-0"><summary className="cursor-pointer text-sm font-semibold">{name}</summary><div className="mt-2 flex flex-col gap-1.5">{children}</div></details>
  );
  const Opt = ({ active, to, label }: { active: boolean; to: string; label: string }) => (
    <Link href={to} scroll={false} className={`flex items-center gap-2 text-[13px] ${active ? 'font-semibold text-ink' : 'text-ink/80'}`}>
      <span className={`inline-block h-4 w-4 rounded-[3px] border ${active ? 'border-[#1a2024] bg-[#1a2024]' : 'border-gray-400'}`} />{label}
    </Link>
  );

  const panel = (
    <div className="md:grid md:grid-cols-3 md:gap-x-10 lg:grid-cols-6">
      {chips.length > 0 && <Link href={basePath + buildQuery({ ...f, q: f.q }, { category: undefined, price: undefined, min: undefined, max: undefined, rating: undefined, avail: undefined, discount: undefined, colors: undefined, use: undefined })} className="mb-1 inline-block text-sm font-semibold text-brand underline md:col-span-full">Clear all</Link>}
      {!fixed && <Group name="Category">{CATEGORIES.map(c => <Opt key={c.handle} active={f.category === c.handle} to={href({ category: f.category === c.handle ? undefined : c.handle })} label={c.label} />)}</Group>}
      {fixed && <Group name="Category">{CATEGORIES.map(c => <Link key={c.handle} href={`/collections/${c.handle}`} className={`text-[13px] ${c.handle === handle ? 'font-semibold text-ink' : 'text-ink/80'}`}>{c.label}</Link>)}</Group>}
      <Group name="Price">{PRICE_BANDS.map(b => <Opt key={b.value} active={f.band === b.value} to={href({ price: f.band === b.value ? undefined : b.value, min: undefined, max: undefined })} label={b.label} />)}</Group>
      <Group name="Customer Rating">{RATINGS.map(r => <Opt key={r.value} active={String(f.rating) === r.value} to={href({ rating: String(f.rating) === r.value ? undefined : r.value })} label={r.label} />)}</Group>
      <Group name="Availability">
        <Opt active={f.avail === 'in'} to={href({ avail: f.avail === 'in' ? undefined : 'in' })} label="In stock" />
        <Opt active={f.avail === 'out'} to={href({ avail: f.avail === 'out' ? undefined : 'out' })} label="Out of stock" />
      </Group>
      <Group name="Discount">{DISCOUNTS.map(d => <Opt key={d.value} active={String(f.discount) === d.value} to={href({ discount: String(f.discount) === d.value ? undefined : d.value })} label={d.label} />)}</Group>
      <Group name="Color">{COLOR_COUNTS.map(d => <Opt key={d.value} active={String(f.colors) === d.value} to={href({ colors: String(f.colors) === d.value ? undefined : d.value })} label={d.label} />)}</Group>
    </div>
  );

  const sorts = SORTS.map(s => ({ ...s, href: href({ sort_by: s.value === 'featured' ? undefined : s.value }) }));
  const clearAll = basePath + buildQuery(f, { category: undefined, price: undefined, min: undefined, max: undefined, rating: undefined, avail: undefined, discount: undefined, colors: undefined, use: undefined, q: fixed ? f.q : undefined });
  const pill = 'whitespace-nowrap rounded-full px-5 py-2.5 text-[15px] font-medium';

  return (
    <div className="px-4 pb-24 pt-4 md:px-10 md:pb-8 md:pt-8">
      <nav className="mb-6 flex items-center gap-1.5 text-[11px] text-ink/80 md:mb-8" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand">Home</Link><span aria-hidden>&rsaquo;</span><span>{crumb}</span>
      </nav>
      <h1 className="mb-6 text-2xl font-semibold leading-tight md:mb-8 md:text-[24px]">{heading}</h1>
      {fixed && (
        <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:mb-8 md:px-0">
          <Link href={`/collections/${handle}`} className={`${pill} bg-[#eef1f3] text-[#1a2024]`}>All Products</Link>
          {CATEGORIES.filter(c => c.handle !== handle).map(c => <Link key={c.handle} href={`/collections/${c.handle}`} className={`${pill} text-[#8a9399] hover:text-[#1a2024]`}>{shortLabel(c.label)}</Link>)}
        </div>
      )}
      <FilterShell sorts={sorts} current={f.sort} count={total} panel={panel} />
      {chips.length > 0 && (
        <div className="my-3 flex flex-wrap items-center gap-2">
          {chips.map(c => <Link key={c.label} href={href(c.remove)} className="flex items-center gap-1.5 rounded-full border border-line bg-gray-50 px-3 py-1 text-xs font-medium">{c.label} <span aria-hidden>&times;</span></Link>)}
          <Link href={clearAll} className="text-xs font-semibold text-brand underline">Clear all</Link>
        </div>
      )}
      {total === 0 ? (
        <div className="py-20 text-center">
          <h2 className="text-xl font-bold">No products found</h2>
          <p className="mt-1 text-sm text-muted">Try removing some filters or searching for something else.</p>
          <Link href={basePath} className="mt-4 inline-block rounded-lg bg-[#1a2024] px-6 py-3 text-sm font-bold text-white">Clear filters</Link>
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-2.5 md:gap-3.5 lg:grid-cols-3 lg:gap-7">{shown.map(p => <ProductCard key={p.id} p={p} list />)}</div>
          {shown.length < total && (
            <div className="mt-8 text-center">
              <Link href={href({ page: String(f.page + 1) })} scroll={false} className="inline-block rounded-lg bg-[#1a2024] px-10 py-3 text-sm font-semibold text-white">Load More</Link>
              <p className="mt-2 text-xs text-muted">Showing {shown.length} of {total}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
