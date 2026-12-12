import { StorefrontShell } from '@/components/layout/StorefrontShell';
import {
  CategoryCarousel,
  CuratedShowcase,
  DiscoveryAndBrands,
  FlashSaleSection,
  HeroBento,
  LookbookBanners,
  TrustStrip,
} from '@/components/home/HomeSections';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  FALLBACK_VENDORS,
  serverApiGet,
} from '@/lib/storefront-data';
import type { ProductSummary } from '@/types/api';

interface HomeApiResponse {
  heroSlides: Array<{ id: string; kicker?: string; title: string; subtitle?: string; imageUrl?: string; ctaLabel?: string; ctaHref?: string }>;
  sidePromos: Array<{ id: string; kicker?: string; title: string; imageUrl?: string; ctaLabel?: string; ctaHref?: string }>;
  lookbookBanners: Array<{ id: string; kicker?: string; title: string; subtitle?: string; imageUrl?: string; ctaLabel?: string; ctaHref?: string }>;
  categories: typeof FALLBACK_CATEGORIES;
  vendors: typeof FALLBACK_VENDORS;
  flashSale: {
    endsAt?: string;
    flashSaleItems?: Array<{ product: ProductSummary }>;
  } | null;
}

export default async function HomePage() {
  const [homeData, catalogData] = await Promise.all([
    serverApiGet<HomeApiResponse>('/campaigns/home', {
      heroSlides: [
        {
          id: 'h1',
          kicker: 'AUTUMN / WINTER ARCHIVE 04',
          title: 'Considered Tailoring. Built to Endure.',
          subtitle: 'Small-batch architectural garments from independent fashion houses.',
          imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1400&auto=format&fit=crop',
          ctaLabel: 'Shop Collection',
          ctaHref: '/shop',
        },
      ],
      sidePromos: [
        {
          id: 'sp1',
          kicker: 'CAPSULE 01',
          title: 'The Linen Edit',
          imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop',
          ctaLabel: 'View Drop',
          ctaHref: '/collections/shirts',
        },
        {
          id: 'sp2',
          kicker: 'CAPSULE 02',
          title: 'Leather Footwear',
          imageUrl: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&auto=format&fit=crop',
          ctaLabel: 'Explore Pairs',
          ctaHref: '/collections/footwear',
        },
      ],
      lookbookBanners: [
        {
          id: 'lb1',
          kicker: 'EDITORIAL LOOKBOOK 01',
          title: 'Monochrome Tailoring',
          subtitle: 'Structured wool blazers and pleated trousers.',
          imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1000&auto=format&fit=crop',
          ctaHref: '/collections/blazers',
        },
        {
          id: 'lb2',
          kicker: 'EDITORIAL LOOKBOOK 02',
          title: 'Artisan Handloom',
          subtitle: 'Contemporary silhouettes in muslin and khadi.',
          imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=1000&auto=format&fit=crop',
          ctaHref: '/collections/ethnic-festive',
        },
      ],
      categories: FALLBACK_CATEGORIES,
      vendors: FALLBACK_VENDORS,
      flashSale: null,
    }),
    serverApiGet<{ items: ProductSummary[] }>('/catalog/products?limit=24', {
      items: FALLBACK_PRODUCTS,
    }),
  ]);

  const products = catalogData.items?.length ? catalogData.items : FALLBACK_PRODUCTS;
  const flashProducts =
    homeData.flashSale?.flashSaleItems?.map((f) => f.product).filter(Boolean) ||
    products.slice(0, 5);
  const flashEndsAt =
    homeData.flashSale?.endsAt || new Date(Date.now() + 18 * 3600 * 1000).toISOString();

  const menProducts = products.filter((p) => p.gender.toLowerCase() === 'men');
  const womenProducts = products.filter((p) => p.gender.toLowerCase() === 'women');

  return (
    <StorefrontShell>
      {/* Sec 03: Hero Slider + Side Promos */}
      <HeroBento slides={homeData.heroSlides} promos={homeData.sidePromos} />

      {/* Sec 04: Trust Strip + Editorial Marquee */}
      <TrustStrip />

      {/* Sec 05: Shop by Category Carousel */}
      <CategoryCarousel
        categories={homeData.categories?.length ? homeData.categories : FALLBACK_CATEGORIES}
      />

      {/* Sec 06: Flash Sale / Deals of the Day */}
      <FlashSaleSection endsAt={flashEndsAt} products={flashProducts} />

      {/* Sec 07: Curated Category Showcases (Men & Women) */}
      <CuratedShowcase
        kicker="MENSWEAR EDIT"
        title="Tailoring & Linen"
        subcategories={[
          { label: 'Shirts', filterKey: 'shirts' },
          { label: 'Trousers', filterKey: 'trousers' },
          { label: 'Ethnic & Khadi', filterKey: 'ethnic-festive' },
        ]}
        products={menProducts.length ? menProducts : products}
      />
      <CuratedShowcase
        kicker="WOMENSWEAR EDIT"
        title="Silhouettes & Knitwear"
        subcategories={[
          { label: 'Blazers', filterKey: 'blazers' },
          { label: 'Knitwear', filterKey: 'knitwear' },
          { label: 'Outerwear', filterKey: 'outerwear' },
        ]}
        products={womenProducts.length ? womenProducts : products}
      />

      {/* Sec 08: Mid-Page Lookbook Banners */}
      <LookbookBanners banners={homeData.lookbookBanners} />

      {/* Sec 09: Tabbed Discovery & Partner Stores */}
      <DiscoveryAndBrands
        products={products}
        vendors={homeData.vendors?.length ? homeData.vendors : FALLBACK_VENDORS}
      />
    </StorefrontShell>
  );
}
