import Listing from '@/components/listing/Listing';
import type { SP } from '@/lib/filter';

export const metadata = { title: 'Search | boAt Lifestyle' };

export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  return <Listing basePath="/search" handle="" sp={sp} />;
}
