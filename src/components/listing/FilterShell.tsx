'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export type SortOpt = { value: string; label: string; href: string };

/** Desktop: sidebar. Mobile: Filter + Sort buttons, slide-up drawer. */
export default function FilterShell({ children, sorts, current, count }: { children: React.ReactNode; sorts: SortOpt[]; current: string; count: number }) {
  const [open, setOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const router = useRouter();
  const cur = current || 'featured';
  return (
    <>
      {/* mobile bar */}
      <div className="sticky top-0 z-30 -mx-4 flex border-y border-line bg-white md:hidden">
        <button onClick={() => setOpen(true)} className="flex-1 py-3 text-sm font-semibold">Filter</button>
        <div className="w-px bg-line" />
        <button onClick={() => setSortOpen(true)} className="flex-1 py-3 text-sm font-semibold">Sort</button>
      </div>
      {/* desktop sort */}
      <div className="hidden items-center justify-end gap-2 md:flex">
        <label htmlFor="sort" className="text-sm text-muted">Sort by:</label>
        <select id="sort" value={cur} onChange={e => router.push(sorts.find(s => s.value === e.target.value)!.href)} className="rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium">
          {sorts.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>
      {/* drawer */}
      {open && <div className="fixed inset-0 z-50 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}
      <div
        onClick={e => { if ((e.target as HTMLElement).closest('a')) setOpen(false); }}
        className={`fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white p-4 transition-transform duration-300 md:hidden ${open ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="mb-2 flex items-center justify-between"><h2 className="text-lg font-bold">Filter</h2><button onClick={() => setOpen(false)} aria-label="Close" className="text-2xl leading-none">&times;</button></div>
        {children}
        <button onClick={() => setOpen(false)} className="mt-4 w-full rounded-lg bg-boat-black py-3 text-sm font-bold text-white">Show {count} products</button>
      </div>
      {sortOpen && <div className="fixed inset-0 z-50 bg-black/50 md:hidden" onClick={() => setSortOpen(false)} />}
      <div className={`fixed inset-x-0 bottom-0 z-50 rounded-t-2xl bg-white p-4 transition-transform duration-300 md:hidden ${sortOpen ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="mb-2 flex items-center justify-between"><h2 className="text-lg font-bold">Sort</h2><button onClick={() => setSortOpen(false)} aria-label="Close" className="text-2xl leading-none">&times;</button></div>
        {sorts.map(s => (
          <button key={s.value} onClick={() => { setSortOpen(false); router.push(s.href); }} className={`block w-full border-b border-line py-3 text-left text-sm ${cur === s.value ? 'font-bold text-brand' : ''}`}>{s.label}</button>
        ))}
      </div>
      {/* sidebar (desktop) rendered by parent via hidden md:block wrapper */}
    </>
  );
}
