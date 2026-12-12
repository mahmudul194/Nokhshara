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
import { serverApiGet } from '@/lib/storefront-data';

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
    categories: [],
    newArrivals: [],
    bestSellers: [],
    flashDeals: [],
    featuredVendors: [],
  });

  return (
    <StorefrontShell>
      <HeroBento slides={homeData.heroSlides} promos={homeData.sidePromos} />
      <CategoryCarousel categories={homeData.categories ?? []} />
      <FlashDealsSection
        products={homeData.flashDeals ?? []}
        endsAt={homeData.flashSales?.[0]?.endsAt}
      />
      <EditorialProductGrid
        kicker="04 / Latest Release"
        title="New Arrivals"
        href="/shop?sort=newest"
        variant="new"
        products={homeData.newArrivals ?? []}
      />
      <LookbookSpread />
      <EditorialProductGrid
        kicker="06 / Client Favorites"
        title="Best Sellers"
        href="/shop?sort=best_selling"
        variant="best"
        products={homeData.bestSellers ?? []}
      />
      <VendorSpotlight vendors={homeData.featuredVendors ?? []} />
    </StorefrontShell>
  );
}
