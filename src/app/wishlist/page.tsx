'use client';
import Link from 'next/link';
import { useWishlist } from '@/components/Providers';
import { useCatalog } from '@/components/auth/useCatalog';
import ProductCard from '@/components/ProductCard';

export default function WishlistPage() {
  const { ids } = useWishlist();
  const { byId, ready } = useCatalog();
  const items = ids.map(byId).filter((p): p is NonNullable<ReturnType<typeof byId>> => !!p);
  return (
    <div className="container-boat py-8">
      <h1 className="text-2xl font-bold mb-5">My Wishlist</h1>
      {ready && items.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-xl font-bold">Your wishlist is empty</p>
          <p className="text-sm text-muted mt-1">Tap the heart on any product to save it here.</p>
          <Link href="/collections/all" className="inline-block mt-5 bg-brand text-white font-semibold px-8 py-3 rounded-lg">Start shopping</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {items.map(p => (
            <div key={p.id}>
              <ProductCard p={p} />
              <Link href={`/products/${p.handle}`} className="block text-center border border-black rounded-lg py-2 text-sm font-semibold mt-2">Select options</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
