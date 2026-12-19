import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Listing from '@/components/listing/Listing';
import { CATEGORIES } from '@/lib/catalog';

type Props = { params: Promise<{ handle: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const label = CATEGORIES.find(c => c.handle === handle)?.label ?? 'All Products';
  return { title: `${label} | boAt Lifestyle` };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { handle } = await params;
  if (handle !== 'all' && !CATEGORIES.some(c => c.handle === handle)) notFound();
  const sp = await searchParams;
  return <Listing basePath={`/collections/${handle}`} handle={handle} sp={sp} />;
}
