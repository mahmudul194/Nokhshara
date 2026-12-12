import type { MetadataRoute } from 'next';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS, FALLBACK_VENDORS } from '@/lib/storefront-data';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const staticRoutes = ['', '/shop', '/vendors', '/track-order', '/about', '/faq', '/contact'].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const categoryRoutes = FALLBACK_CATEGORIES.map((c) => ({
    url: `${baseUrl}/collections/${c.slug}`,
    lastModified: new Date(),
  }));

  const productRoutes = FALLBACK_PRODUCTS.map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    lastModified: new Date(),
  }));

  const vendorRoutes = FALLBACK_VENDORS.map((v) => ({
    url: `${baseUrl}/stores/${v.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...vendorRoutes];
}
