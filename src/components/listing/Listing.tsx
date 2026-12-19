import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import FilterShell from './FilterShell';
import { allSlim, CATEGORIES } from '@/lib/catalog';
import { applyFilters, buildQuery, activeChips, parseParams, SORTS, PRICE_BANDS, RATINGS, DISCOUNTS, COLOR_COUNTS, PAGE_SIZE, type SP } from '@/lib/filter';

const catLabel = (h: string) => CATEGORIES.find(c => c.handle === h)?.label ?? h;

export default function Listing({ basePath, handle, sp, title }: { basePath: string; handle: string; sp: SP; title?: string }) {
  const fixed = !!handle && handle !== 'all';
  const f = parseParams(sp, handle);
  const results = applyFilters(allSlim(), f);
  const total = results.length;
  const shown = results.slice(0, f.page * PAGE_SIZE);
  const href = (over: Record<string, string | undefined>) => basePath + buildQuery(f, over);
  const chips = activeChips(f, catLabel, fixed);
  const heading = title ?? (fixed ? catLabel(handle) : f.q ? `Search results for "${f.q}"` : 'All Products');

  const Group = ({ name, children }: { name: string; children: React.ReactNode }) => (
    <details open className="border-b border-line py-3"><summary className="cursor-pointer text-sm font-bold uppercase tracking-wide">{name}</summary><div className="mt-2 flex flex-col gap-1.5">{children}</div></details>
  );
  const Opt = ({ active, to, label }: { active: boolean; to: string; label: string }) => (
    <Link href={to} scroll={false} className={`flex items-center gap-2 text-sm ${active ? 'font-semibold text-brand' : 'text-ink'}`}>
      <span className={`inline-block h-4 w-4 rounded border ${active ? 'border-brand bg-brand' : 'border-gray-400'}`} />{label}
    </Link>
  );

  const panel = (
    <div>
      {chips.length > 0 && <Link href={basePath + buildQuery({ ...f, q: f.q }, { category: undefined, price: undefined, min: undefined, max: undefined, rating: undefined, avail: undefined, discount: undefined, colors: undefined, use: undefined })} className="mb-1 inline-block text-sm font-semibold text-brand underline">Clear all</Link>}
      {!fixed && <Group name="Category">{CATEGORIES.map(c => <Opt key={c.handle} active={f.category === c.handle} to={href({ category: f.category === c.handle ? undefined : c.handle })} label={c.label} />)}</Group>}
      {fixed && <Group name="Categories">{CATEGORIES.map(c => <Link key={c.handle} href={`/collections/${c.handle}`} className={`text-sm ${c.handle === handle ? 'font-semibold text-brand' : 'text-ink'}`}>{c.label}</Link>)}</Group>}
      <Group name="Price">{PRICE_BANDS.map(b => <Opt key={b.value} active={f.band === b.value} to={href({ price: f.band === b.value ? undefined : b.value, min: undefined, max: undefined })} label={b.label} />)}</Group>
      <Group name="Customer Rating">{RATINGS.map(r => <Opt key={r.value} active={String(f.rating) === r.value} to={href({ rating: String(f.rating) === r.value ? undefined : r.value })} label={r.label} />)}</Group>
      <Group name="Availability">
        <Opt active={f.avail === 'in'} to={href({ avail: f.avail === 'in' ? undefined : 'in' })} label="In stock" />
        <Opt active={f.avail === 'out'} to={href({ avail: f.avail === 'out' ? undefined : 'out' })} label="Out of stock" />
      </Group>
      <Group name="Discount">{DISCOUNTS.map(d => <Opt key={d.value} active={String(f.discount) === d.value} to={href({ discount: String(f.discount) === d.value ? undefined : d.value })} label={d.label} />)}</Group>
      <Group name="Colours">{COLOR_COUNTS.map(d => <Opt key={d.value} active={String(f.colors) === d.value} to={href({ colors: String(f.colors) === d.value ? undefined : d.value })} label={d.label} />)}</Group>
    </div>
  );

  const sorts = SORTS.map(s => ({ ...s, href: href({ sort_by: s.value === 'featured' ? undefined : s.value }) }));

  return (
    <div className="container-boat py-4 md:py-6">
      <nav className="mb-2 text-xs text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand">Home</Link> / <span className="text-ink">{fixed ? catLabel(handle) : f.q ? 'Search' : 'All Products'}</span>
      </nav>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-extrabold md:text-3xl">{heading}</h1>
        <span className="text-sm text-muted">{total} {total === 1 ? 'product' : 'products'}</span>
      </div>
      <div className="md:flex md:gap-8">
        <aside className="hidden w-60 shrink-0 md:block"><h2 className="mb-1 text-lg font-bold">Filter</h2>{panel}</aside>
        <div className="min-w-0 flex-1">
          <FilterShell sorts={sorts} current={f.sort} count={total}>{panel}</FilterShell>
          {chips.length > 0 && (
            <div className="my-3 flex flex-wrap items-center gap-2">
              {chips.map(c => <Link key={c.label} href={href(c.remove)} className="flex items-center gap-1.5 rounded-full border border-line bg-gray-50 px-3 py-1 text-xs font-medium">{c.label} <span aria-hidden>&times;</span></Link>)}
              <Link href={basePath + buildQuery(f, { category: undefined, price: undefined, min: undefined, max: undefined, rating: undefined, avail: undefined, discount: undefined, colors: undefined, use: undefined, q: fixed ? f.q : undefined })} className="text-xs font-semibold text-brand underline">Clear all</Link>
            </div>
          )}
          {total === 0 ? (
            <div className="py-20 text-center">
              <h2 className="text-xl font-bold">No products found</h2>
              <p className="mt-1 text-sm text-muted">Try removing some filters or searching for something else.</p>
              <Link href={basePath} className="mt-4 inline-block rounded-lg bg-boat-black px-6 py-3 text-sm font-bold text-white">Clear filters</Link>
            </div>
          ) : (
            <>
              <div className="mt-3 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{shown.map(p => <ProductCard key={p.id} p={p} />)}</div>
              {shown.length < total && (
                <div className="mt-8 text-center">
                  <Link href={basePath + buildQuery(f, { page: String(f.page + 1) })} scroll={false} className="inline-block rounded-lg border-2 border-boat-black px-8 py-3 text-sm font-bold hover:bg-boat-black hover:text-white">Load more</Link>
                  <p className="mt-2 text-xs text-muted">Showing {shown.length} of {total}</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
