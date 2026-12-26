import type { Metadata } from 'next';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { CatalogClient } from '@/components/catalog/CatalogClient';
import { serverApiGet } from '@/lib/storefront-data';
import type { ProductSummary } from '@/types/api';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const label = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    title: `${label} Collection`,
    description: `Curated ${label} apparel from independent fashion houses on Nokshara.`,
    alternates: { canonical: `/collections/${slug}` },
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const label = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const [data, categories] = await Promise.all([
    serverApiGet<{ items: ProductSummary[] }>(
      `/catalog/products?category=${encodeURIComponent(slug)}&limit=48`,
      { items: [] },
    ),
    serverApiGet<Array<{ slug: string; name: string; imageUrl?: string | null }>>('/catalog/categories', []),
  ]);
  const products = data.items ?? [];
  const matchedCat = categories.find((c) => c.slug === slug);
  const displayLabel = matchedCat?.name || label;

  return (
    <StorefrontShell>
      <CatalogClient
        title={displayLabel}
        description={`Focused ${displayLabel.toLowerCase()} edit crafted with traceable natural fibers and restrained tailoring.`}
        initialProducts={products}
        initialCategory={slug}
        heroImage={matchedCat?.imageUrl || '/images/lookbook/tailoring.webp'}
      />
    </StorefrontShell>
  );
}
