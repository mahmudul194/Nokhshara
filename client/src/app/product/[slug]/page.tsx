import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { ProductDetailClient } from '@/components/pdp/ProductDetailClient';
import { FALLBACK_PRODUCTS, serverApiGet } from '@/lib/storefront-data';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fallback = FALLBACK_PRODUCTS.find((p) => p.slug === slug) || FALLBACK_PRODUCTS[0];
  const data = await serverApiGet<{ product: typeof fallback }>(`/catalog/products/${slug}`, {
    product: fallback,
  });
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
  const fallbackProd = FALLBACK_PRODUCTS.find((p) => p.slug === slug);

  const data = await serverApiGet<{
    product: (typeof FALLBACK_PRODUCTS)[0] & {
      description?: string;
      reviews?: unknown[];
    };
    fitCounts: { runs_small: number; true_to_size: number; runs_large: number };
    completeTheLook: typeof FALLBACK_PRODUCTS;
    related: typeof FALLBACK_PRODUCTS;
  } | null>(`/catalog/products/${slug}`, fallbackProd ? {
    product: {
      ...fallbackProd,
      description: `Crafted in small batches by ${fallbackProd.vendor.storeName}.`,
      reviews: [],
    },
    fitCounts: { runs_small: 1, true_to_size: 8, runs_large: 1 },
    completeTheLook: FALLBACK_PRODUCTS.slice(1, 5),
    related: FALLBACK_PRODUCTS.slice(0, 4),
  } : null);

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
