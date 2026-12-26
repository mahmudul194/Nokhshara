import { StorefrontShell } from '@/components/layout/StorefrontShell';
import {
  EditorialProductGrid,
  HeroBento,
  MenWomenSplit,
  PinnedCollectionsSection,
  RethinkWardrobeSection,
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
  storefront?: {
    announcementText?: string;
    womenTitle?: string;
    womenSubtitle?: string;
    womenImage?: string;
    menTitle?: string;
    menSubtitle?: string;
    menImage?: string;
  } | null;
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
    storefront: null,
  });

  return (
    <StorefrontShell announcementText={homeData.storefront?.announcementText}>
      <HeroBento slides={homeData.heroSlides} promos={homeData.sidePromos} />
      <RethinkWardrobeSection />
      <MenWomenSplit config={homeData.storefront} />
      <EditorialProductGrid
        kicker="04 / Latest Release"
        title="New Arrivals"
        href="/shop?sort=newest"
        variant="new"
        products={homeData.newArrivals ?? []}
      />
      <PinnedCollectionsSection />
    </StorefrontShell>
  );
}
