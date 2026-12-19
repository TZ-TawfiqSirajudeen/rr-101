'use client';
// STUB CONTRACT (agent "state" replaces the implementation, keeps these exports/signatures).
import { createContext, useContext } from 'react';
import type { CartLine } from '@/lib/types';
export type AppUser = { id: string; email: string; name: string };
export type Auth = { user: AppUser | null; loading: boolean; signUp(email: string, password: string, name: string): Promise<{ error?: string; needsConfirm?: boolean }>; signIn(email: string, password: string): Promise<{ error?: string }>; signOut(): Promise<void>; updateProfile(p: { full_name?: string; phone?: string; address?: Record<string, string> }): Promise<void>; profile: { full_name?: string; phone?: string; address?: Record<string, string> } };
export type Cart = { lines: CartLine[]; count: number; open: boolean; openDrawer(): void; closeDrawer(): void; add(productId: string, variantId: string, variantTitle: string, qty?: number): void; setQty(key: string, qty: number): void; remove(key: string): void; clear(): void };
export type Wishlist = { ids: string[]; count: number; has(id: string): boolean; toggle(id: string): void };
const noop = async () => ({});
export const AuthCtx = createContext<Auth>({ user: null, loading: false, signUp: noop, signIn: noop, signOut: async () => {}, updateProfile: async () => {}, profile: {} });
export const CartCtx = createContext<Cart>({ lines: [], count: 0, open: false, openDrawer() {}, closeDrawer() {}, add() {}, setQty() {}, remove() {}, clear() {} });
export const WishCtx = createContext<Wishlist>({ ids: [], count: 0, has: () => false, toggle() {} });
export const useAuth = () => useContext(AuthCtx);
export const useCart = () => useContext(CartCtx);
export const useWishlist = () => useContext(WishCtx);
export default function Providers({ children }: { children: React.ReactNode }) { return <>{children}</>; }
