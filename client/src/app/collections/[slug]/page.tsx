import type { Metadata } from 'next';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { CatalogClient } from '@/components/catalog/CatalogClient';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS, serverApiGet } from '@/lib/storefront-data';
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
  const data = await serverApiGet<{ items: ProductSummary[] }>(
    `/catalog/products?category=${encodeURIComponent(slug)}&limit=48`,
    { items: FALLBACK_PRODUCTS },
  );
  const products = data.items?.length ? data.items : FALLBACK_PRODUCTS;
  const matchedCat = FALLBACK_CATEGORIES.find((c) => c.slug === slug);

  return (
    <StorefrontShell>
      <CatalogClient
        title={label}
        description={`Focused ${label.toLowerCase()} edit crafted with traceable natural fibers and restrained tailoring.`}
        initialProducts={products}
        initialCategory={slug}
        heroImage={matchedCat?.imageUrl || '/images/lookbook/tailoring.webp'}
      />
    </StorefrontShell>
  );
}
