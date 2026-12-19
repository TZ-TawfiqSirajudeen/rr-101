'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/Providers';
import { inr } from '@/lib/format';
import type { Order } from '@/components/auth/useCatalog';

const AF = ['line1', 'city', 'state', 'pincode'] as const;
const AL: Record<string, string> = { line1: 'Address', city: 'City', state: 'State', pincode: 'Pincode' };

export default function AccountPage() {
  const { user, loading, profile, updateProfile, signOut } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<'profile' | 'addresses' | 'orders'>('profile');
  const [name, setName] = useState(''); const [phone, setPhone] = useState('');
  const [addr, setAddr] = useState<Record<string, string>>({});
  const [orders, setOrders] = useState<Order[]>([]);
  const [saved, setSaved] = useState('');

  useEffect(() => { if (!loading && !user) router.replace('/login?next=/account'); }, [loading, user, router]);
  useEffect(() => { setName(profile.full_name || user?.name || ''); setPhone(profile.phone || ''); setAddr(profile.address || {}); }, [profile, user]);
  useEffect(() => { try { const raw = JSON.parse(localStorage.getItem('boat_orders') || '[]'); const list = Array.isArray(raw) ? (raw as (Order & { uid?: string })[]) : []; setOrders(list.filter(o => o && typeof o === 'object' && Array.isArray(o.items) && (!o.uid || o.uid === user?.id))); } catch { /* */ } }, [tab, user]);

  if (loading || !user) return <div className="container-boat py-16 text-center text-muted">Loading...</div>;
  const flash = (m: string) => { setSaved(m); setTimeout(() => setSaved(''), 2500); };
  const cls = 'w-full border border-line rounded-lg px-3 py-3 text-sm outline-none focus:border-black';
  const tabs = [['profile', 'Profile'], ['addresses', 'Addresses'], ['orders', 'Orders']] as const;
  return (
    <div className="container-boat py-8">
      <h1 className="text-2xl font-bold">My Account</h1>
      <p className="text-sm text-muted mb-5">{user.email}</p>
      <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6">
        {tabs.map(([k, t]) => <button key={k} onClick={() => setTab(k)} className={`px-5 py-2 rounded-full text-sm font-semibold border ${tab === k ? 'bg-black text-white border-black' : 'border-line'}`}>{t}</button>)}
        <Link href="/wishlist" className="px-5 py-2 rounded-full text-sm font-semibold border border-line">Wishlist</Link>
        <button onClick={async () => { await signOut(); router.push('/'); router.refresh(); }} className="px-5 py-2 rounded-full text-sm font-semibold border border-brand text-brand">Logout</button>
      </div>
      {saved && <p className="text-sm text-green-700 mb-3">{saved}</p>}
      {tab === 'profile' && (
        <form className="max-w-md space-y-3" onSubmit={async e => { e.preventDefault(); await updateProfile({ full_name: name.trim(), phone: phone.trim() }); flash('Profile saved'); }}>
          <label className="block text-sm font-semibold">Full name<input className={cls + ' mt-1 font-normal'} value={name} onChange={e => setName(e.target.value)} /></label>
          <label className="block text-sm font-semibold">Phone<input className={cls + ' mt-1 font-normal'} value={phone} onChange={e => setPhone(e.target.value)} /></label>
          <button className="bg-brand text-white font-semibold px-8 py-3 rounded-lg">Save</button>
        </form>
      )}
      {tab === 'addresses' && (
        <form className="max-w-md space-y-3" onSubmit={async e => { e.preventDefault(); await updateProfile({ address: addr }); flash('Address saved'); }}>
          {AF.map(f => <label key={f} className="block text-sm font-semibold">{AL[f]}<input className={cls + ' mt-1 font-normal'} value={addr[f] || ''} onChange={e => setAddr({ ...addr, [f]: e.target.value })} /></label>)}
          <button className="bg-brand text-white font-semibold px-8 py-3 rounded-lg">Save address</button>
        </form>
      )}
      {tab === 'orders' && (orders.length === 0 ? (
        <div><p className="text-muted">You have no orders yet.</p><Link href="/collections/all" className="inline-block mt-3 bg-brand text-white px-6 py-3 rounded-lg font-semibold">Start shopping</Link></div>
      ) : (
        <div className="space-y-4 max-w-2xl">
          {orders.map(o => (
            <div key={o.id} className="border border-line rounded-[10px] p-4">
              <div className="flex justify-between font-semibold"><span>Order #{o.id}</span><span>{inr(o.total)}</span></div>
              <p className="text-xs text-muted mb-2">{new Date(o.date).toLocaleDateString('en-IN')} - {o.payment}</p>
              {o.items.map((i, k) => <p key={k} className="text-sm">{i.title} x {i.qty}</p>)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
