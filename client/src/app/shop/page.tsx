import type { Metadata } from 'next';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { CatalogClient } from '@/components/catalog/CatalogClient';
import { FALLBACK_PRODUCTS, serverApiGet } from '@/lib/storefront-data';
import type { ProductSummary } from '@/types/api';

export const metadata: Metadata = {
  title: 'Shop Archive',
  description: 'Browse minimalist menswear, womenswear, ethnic handloom, outerwear, and footwear.',
  alternates: { canonical: '/shop' },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; gender?: string; minDiscount?: string }>;
}) {
  const sp = await searchParams;
  const data = await serverApiGet<{ items: ProductSummary[] }>('/catalog/products?limit=48', {
    items: FALLBACK_PRODUCTS,
  });
  const products = data.items?.length ? data.items : FALLBACK_PRODUCTS;

  return (
    <StorefrontShell>
      <CatalogClient
        title={sp.q ? `Search: "${sp.q}"` : 'Full Archive'}
        description="Architectural silhouettes, natural textiles, and small-batch garments from verified independent labels."
        initialProducts={products}
        initialQuery={sp.q || ''}
      />
    </StorefrontShell>
  );
}
