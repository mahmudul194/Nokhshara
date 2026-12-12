import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { VendorStoreClient } from '@/components/vendor-store/VendorStoreClient';
import { serverApiGet, type FALLBACK_PRODUCTS, type FALLBACK_VENDORS } from '@/lib/storefront-data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await serverApiGet<{ vendor: (typeof FALLBACK_VENDORS)[0] } | null>(`/vendors/${slug}`, null);
  if (!data?.vendor) {
    return { title: 'Atelier Not Found' };
  }
  return {
    title: data.vendor.storeName,
    description: `Shop ${data.vendor.storeName} (${data.vendor.niche || 'Fashion'}) on Nokshara.`,
    alternates: { canonical: `/stores/${slug}` },
  };
}

export default async function VendorStorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await serverApiGet<{
    vendor: (typeof FALLBACK_VENDORS)[0];
    isFollowing: boolean;
    products: typeof FALLBACK_PRODUCTS;
    reviews: never[];
  } | null>(`/vendors/${slug}`, null);

  if (!data?.vendor) {
    notFound();
  }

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
