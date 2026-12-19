'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/Providers';
import { safeNext } from '@/lib/safe';

export default function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const { signIn, signUp } = useAuth();
  const router = useRouter();
  const sp = useSearchParams();
  const next = safeNext(sp.get('next'));
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState('');
  const [err, setErr] = useState(''); const [info, setInfo] = useState(''); const [busy, setBusy] = useState(false);
  const signup = mode === 'signup';

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setInfo('');
    if (signup && name.trim().length < 2) return setErr('Please enter your full name.');
    if (email.length > 254 || !/^\S+@\S+\.\S+$/.test(email.trim())) return setErr('Please enter a valid email address.');
    if (pw.length < 6) return setErr('Password must be at least 6 characters.');
    if (pw.length > 72) return setErr('Password must be at most 72 characters.');
    setBusy(true);
    const r = signup ? await signUp(email.trim(), pw, name.trim()) : await signIn(email.trim(), pw);
    setBusy(false);
    if (r.error) return setErr(r.error);
    if ('needsConfirm' in r && r.needsConfirm) return setInfo('Check your email to confirm your account, then log in.');
    router.push(next); router.refresh();
  }
  const cls = 'w-full border border-line rounded-lg px-3 py-3 text-sm outline-none focus:border-black';
  return (
    <div className="container-boat py-10 flex justify-center">
      <form onSubmit={submit} noValidate className="w-full max-w-[420px] border border-line rounded-[10px] p-6">
        <h1 className="text-2xl font-bold mb-1">{signup ? 'Create account' : 'Login'}</h1>
        <p className="text-sm text-muted mb-5">{signup ? 'Join the boAt Heads family.' : 'Welcome back, boAthead.'}</p>
        {signup && <label className="block mb-3 text-sm font-semibold">Full name<input className={cls + ' mt-1 font-normal'} value={name} maxLength={80} onChange={e => setName(e.target.value)} autoComplete="name" /></label>}
        <label className="block mb-3 text-sm font-semibold">Email<input type="email" className={cls + ' mt-1 font-normal'} value={email} maxLength={254} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
        <label className="block mb-3 text-sm font-semibold">Password<input type="password" className={cls + ' mt-1 font-normal'} value={pw} maxLength={72} onChange={e => setPw(e.target.value)} autoComplete={signup ? 'new-password' : 'current-password'} /></label>
        {err && <p role="alert" className="text-sm text-brand mb-3">{err}</p>}
        {info && <p className="text-sm text-green-700 mb-3">{info}</p>}
        <button disabled={busy} className="w-full bg-brand text-white font-semibold py-3 rounded-lg disabled:opacity-60">{busy ? 'Please wait...' : signup ? 'Sign up' : 'Login'}</button>
        <p className="text-sm text-center mt-4">
          {signup ? <>Already have an account? <Link className="underline font-semibold" href={`/login?next=${encodeURIComponent(next)}`}>Login</Link></> : <>New to boAt? <Link className="underline font-semibold" href={`/signup?next=${encodeURIComponent(next)}`}>Create an account</Link></>}
        </p>
      </form>
    </div>
  );
}
