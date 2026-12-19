'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export type SortOpt = { value: string; label: string; href: string };

const Chev = ({ open }: { open?: boolean }) => <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden className={`transition-transform ${open ? 'rotate-180' : ''}`}><path fill="none" d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="2" /></svg>;
const SortIcon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" /></svg>;
const FilterIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M3 7h10M17 7h4M3 17h4M11 17h10" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></svg>;

/** Desktop: "Filter By" bar toggles an inline filter panel + "Sort by" popover. Mobile: floating Filters / Sort by pill, slide-up drawers. */
export default function FilterShell({ panel, sorts, current, count }: { panel: React.ReactNode; sorts: SortOpt[]; current: string; count: number }) {
  const [open, setOpen] = useState(false);
  const [deskOpen, setDeskOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [dsortOpen, setDsortOpen] = useState(false);
  const router = useRouter();
  const cur = current || 'featured';
  const curLabel = sorts.find(s => s.value === cur)?.label ?? 'Featured';
  const bar = 'bg-[#eef1f3] text-[#1a2024]';
  return (
    <>
      {/* desktop meta bar */}
      <div className="relative hidden items-center justify-between md:flex">
        <button onClick={() => setDeskOpen(!deskOpen)} aria-expanded={deskOpen} className={`${bar} flex h-10 items-center gap-2.5 rounded-lg px-4 text-[15px] font-semibold`}><FilterIcon />Filter By<Chev open={deskOpen} /></button>
        <span className="text-sm text-[#5b656b]">{count} {count === 1 ? 'product' : 'products'}</span>
        <div className="relative">
          <button onClick={() => setDsortOpen(!dsortOpen)} aria-haspopup="listbox" aria-expanded={dsortOpen} className={`${bar} flex h-10 items-center gap-2 rounded-lg px-3.5 text-[15px]`}>
            <SortIcon /><b className="font-semibold">Sort by :</b><span className="text-[#5b656b]">{curLabel}</span><Chev open={dsortOpen} />
          </button>
          {dsortOpen && (
            <ul role="listbox" aria-label="Sort by" className="absolute right-0 top-11 z-30 w-56 rounded-lg border border-line bg-white py-1 shadow-lg">
              {sorts.map(s => <li key={s.value} role="option" aria-selected={cur === s.value}><button onClick={() => { setDsortOpen(false); router.push(s.href); }} className={`block w-full px-4 py-2 text-left text-sm hover:bg-gray-50 ${cur === s.value ? 'font-bold' : ''}`}>{s.label}</button></li>)}
            </ul>
          )}
        </div>
      </div>
      {deskOpen && <div className="mt-3 hidden rounded-xl border border-line bg-white p-5 md:block">{panel}</div>}

      {/* mobile floating pill */}
      <div className="fixed inset-x-0 bottom-[84px] z-30 flex justify-center md:hidden">
        <div className="flex overflow-hidden rounded-xl border border-line bg-[#f0f4f6] shadow-lg">
          <button onClick={() => setOpen(true)} className="flex items-center gap-2.5 px-6 py-3 text-[15px] font-semibold"><FilterIcon />Filters</button>
          <button onClick={() => setSortOpen(true)} className="flex items-center gap-2.5 px-6 py-3 text-[15px] font-semibold"><SortIcon />Sort by</button>
        </div>
      </div>

      {/* drawers */}
      {open && <div className="fixed inset-0 z-50 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}
      <div
        onClick={e => { if ((e.target as HTMLElement).closest('a')) setOpen(false); }}
        className={`fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white p-4 transition-transform duration-300 md:hidden ${open ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="mb-2 flex items-center justify-between"><h2 className="text-lg font-bold">Filter</h2><button onClick={() => setOpen(false)} aria-label="Close" className="text-2xl leading-none">&times;</button></div>
        {panel}
        <button onClick={() => setOpen(false)} className="mt-4 w-full rounded-lg bg-[#1a2024] py-3 text-sm font-bold text-white">Show {count} products</button>
      </div>
      {sortOpen && <div className="fixed inset-0 z-50 bg-black/50 md:hidden" onClick={() => setSortOpen(false)} />}
      <div className={`fixed inset-x-0 bottom-0 z-50 rounded-t-2xl bg-white p-4 transition-transform duration-300 md:hidden ${sortOpen ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="mb-2 flex items-center justify-between"><h2 className="text-lg font-bold">Sort by</h2><button onClick={() => setSortOpen(false)} aria-label="Close" className="text-2xl leading-none">&times;</button></div>
        {sorts.map(s => (
          <button key={s.value} onClick={() => { setSortOpen(false); router.push(s.href); }} className={`block w-full border-b border-line py-3 text-left text-sm ${cur === s.value ? 'font-bold text-brand' : ''}`}>{s.label}</button>
        ))}
      </div>
    </>
  );
}
