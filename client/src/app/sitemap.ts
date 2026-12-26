import type { MetadataRoute } from 'next';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS, FALLBACK_VENDORS, serverApiGet } from '@/lib/storefront-data';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const staticRoutes = ['', '/shop', '/vendors', '/track-order', '/about', '/faq', '/contact'].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const [categories, productPayload, vendors] = await Promise.all([
    serverApiGet<Array<{ slug: string }>>('/catalog/categories', FALLBACK_CATEGORIES),
    serverApiGet<{ items: Array<{ slug: string }> }>('/catalog/products?limit=48', { items: FALLBACK_PRODUCTS }),
    serverApiGet<Array<{ slug: string }>>('/vendors', FALLBACK_VENDORS),
  ]);

  const categoryRoutes = (categories || []).map((c) => ({
    url: `${baseUrl}/collections/${c.slug}`,
    lastModified: new Date(),
  }));

  const productRoutes = (productPayload?.items || []).map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    lastModified: new Date(),
  }));

  const vendorRoutes = (vendors || []).map((v) => ({
    url: `${baseUrl}/stores/${v.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...vendorRoutes];
}
