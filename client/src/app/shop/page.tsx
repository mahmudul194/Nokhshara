import type { Metadata } from 'next';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { CatalogClient } from '@/components/catalog/CatalogClient';
import { serverApiGet } from '@/lib/storefront-data';
import type { ProductSummary } from '@/types/api';

export const metadata: Metadata = {
  title: 'Shop Archive',
  description: 'Browse minimalist menswear, womenswear, ethnic handloom, outerwear, and footwear.',
  alternates: { canonical: '/shop' },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; gender?: string; minDiscount?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const query = new URLSearchParams({ limit: '48' });
  if (sp.q) query.set('q', sp.q);
  if (sp.gender) query.set('gender', sp.gender);
  if (sp.minDiscount) query.set('minDiscount', sp.minDiscount);
  if (sp.sort) query.set('sort', sp.sort);

  const data = await serverApiGet<{ items: ProductSummary[] }>(`/catalog/products?${query.toString()}`, {
    items: [],
  });
  const products = data.items ?? [];

  const title = sp.q
    ? `Search: "${sp.q}"`
    : sp.minDiscount
      ? 'Flash Deals & Sale'
      : sp.gender
        ? `${sp.gender} Archive`
        : 'Full Archive';

  const initialSort =
    sp.sort === 'newest' || sp.sort === 'price_asc' || sp.sort === 'price_desc' ? sp.sort : 'featured';

  return (
    <StorefrontShell>
      <CatalogClient
        title={title}
        description="Architectural silhouettes, natural textiles, and small-batch garments from verified independent labels."
        initialProducts={products}
        initialQuery={sp.q || ''}
        initialGender={sp.gender || ''}
        initialSort={initialSort}
      />
    </StorefrontShell>
  );
}
