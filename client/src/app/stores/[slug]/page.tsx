import type { Metadata } from 'next';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { VendorStoreClient } from '@/components/vendor-store/VendorStoreClient';
import { FALLBACK_PRODUCTS, FALLBACK_VENDORS, serverApiGet } from '@/lib/storefront-data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const v = FALLBACK_VENDORS.find((x) => x.slug === slug) || FALLBACK_VENDORS[0];
  return {
    title: v.storeName,
    description: `Shop ${v.storeName} (${v.niche}) on Nokshara.`,
    alternates: { canonical: `/stores/${slug}` },
  };
}

export default async function VendorStorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const fallbackVendor = FALLBACK_VENDORS.find((v) => v.slug === slug) || FALLBACK_VENDORS[0];
  const data = await serverApiGet<{
    vendor: typeof fallbackVendor;
    isFollowing: boolean;
    products: typeof FALLBACK_PRODUCTS;
    reviews: never[];
  }>(`/vendors/${slug}`, {
    vendor: fallbackVendor,
    isFollowing: false,
    products: FALLBACK_PRODUCTS.filter((p) => p.vendor.slug === slug || slug === 'serein-studio'),
    reviews: [],
  });

  return (
    <StorefrontShell>
      <VendorStoreClient
        vendor={data.vendor}
        initialFollowing={data.isFollowing}
        products={data.products}
        reviews={data.reviews}
      />
    </StorefrontShell>
  );
}
