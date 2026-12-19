import { Suspense } from 'react';
import AuthForm from '@/components/auth/AuthForm';
export const metadata = { title: 'login | boAt' };
export default function Page() { return <Suspense><AuthForm mode="login" /></Suspense>; }
