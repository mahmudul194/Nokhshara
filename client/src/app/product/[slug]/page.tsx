import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { ProductDetailClient } from '@/components/pdp/ProductDetailClient';
import { serverApiGet, type FALLBACK_PRODUCTS } from '@/lib/storefront-data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await serverApiGet<{ product: (typeof FALLBACK_PRODUCTS)[0] } | null>(
    `/catalog/products/${slug}`,
    null,
  );
  if (!data?.product) {
    return { title: 'Product Not Found' };
  }
  return {
    title: data.product.title,
    description: `${data.product.title} by ${data.product.vendor.storeName}. ${data.product.fabricSpec || ''}`,
    alternates: { canonical: `/product/${slug}` },
    openGraph: {
      title: data.product.title,
      images: data.product.images[0]?.url ? [data.product.images[0].url] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const data = await serverApiGet<{
    product: (typeof FALLBACK_PRODUCTS)[0] & {
      description?: string;
      reviews?: unknown[];
    };
    fitCounts: { runs_small: number; true_to_size: number; runs_large: number };
    completeTheLook: typeof FALLBACK_PRODUCTS;
    related: typeof FALLBACK_PRODUCTS;
  } | null>(`/catalog/products/${slug}`, null);

  if (!data) {
    notFound();
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: data.product.title,
    image: data.product.images.map((i) => i.url),
    brand: { '@type': 'Brand', name: data.product.vendor.storeName },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'BDT',
      price: data.product.basePrice,
      availability: 'https://schema.org/InStock',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: data.product.ratingAvg || '4.8',
      reviewCount: Math.max(1, data.product.reviewCount || 1),
    },
  };

  return (
    <StorefrontShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={{
          ...data.product,
          description: data.product.description || `Crafted by ${data.product.vendor.storeName}.`,
          reviews: (data.product.reviews as never[]) || [],
        }}
        fitCounts={data.fitCounts}
        completeTheLook={data.completeTheLook}
        related={data.related}
      />
    </StorefrontShell>
  );
}
