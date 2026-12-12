import { StorefrontShell } from '@/components/layout/StorefrontShell';
import {
  CategoryCarousel,
  EditorialProductGrid,
  FlashDealsSection,
  HeroBento,
  LookbookSpread,
  VendorSpotlight,
  type HomeCampaignSlide,
  type HomeCategory,
  type HomeVendor,
} from '@/components/home/HomeSections';
import type { ProductCardData } from '@/components/storefront/ProductCard';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  FALLBACK_VENDORS,
  serverApiGet,
} from '@/lib/storefront-data';

export const revalidate = 60;

interface HomePayload {
  heroSlides: HomeCampaignSlide[];
  sidePromos: HomeCampaignSlide[];
  flashSales: Array<{ endsAt: string }>;
  categories: HomeCategory[];
  newArrivals: ProductCardData[];
  bestSellers: ProductCardData[];
  flashDeals: ProductCardData[];
  featuredVendors: HomeVendor[];
}

export default async function HomePage() {
  const homeData = await serverApiGet<HomePayload>('/campaigns/home', {
    heroSlides: [],
    sidePromos: [],
    flashSales: [],
    categories: FALLBACK_CATEGORIES,
    newArrivals: FALLBACK_PRODUCTS,
    bestSellers: FALLBACK_PRODUCTS,
    flashDeals: FALLBACK_PRODUCTS.slice(0, 4),
    featuredVendors: FALLBACK_VENDORS,
  });

  return (
    <StorefrontShell>
      <HeroBento slides={homeData.heroSlides} promos={homeData.sidePromos} />
      <CategoryCarousel
        categories={homeData.categories?.length ? homeData.categories : FALLBACK_CATEGORIES}
      />
      <FlashDealsSection
        products={homeData.flashDeals?.length ? homeData.flashDeals : FALLBACK_PRODUCTS.slice(0, 4)}
        endsAt={homeData.flashSales?.[0]?.endsAt}
      />
      <EditorialProductGrid
        kicker="04 / Latest Release"
        title="New Arrivals"
        href="/shop?sort=newest"
        variant="new"
        products={homeData.newArrivals?.length ? homeData.newArrivals : FALLBACK_PRODUCTS}
      />
      <LookbookSpread />
      <EditorialProductGrid
        kicker="06 / Client Favorites"
        title="Best Sellers"
        href="/shop?sort=best_selling"
        variant="best"
        products={homeData.bestSellers?.length ? homeData.bestSellers : FALLBACK_PRODUCTS}
      />
      <VendorSpotlight
        vendors={homeData.featuredVendors?.length ? homeData.featuredVendors : FALLBACK_VENDORS}
      />
    </StorefrontShell>
  );
}
