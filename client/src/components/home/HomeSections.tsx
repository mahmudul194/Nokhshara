'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Lock, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Marquee } from '@/components/ui/Marquee';
import { SafeImage } from '@/components/ui/SafeImage';
import { Tabs } from '@/components/ui/Tabs';
import type { ProductSummary } from '@/types/api';

interface CampaignItem {
  id: string;
  kicker?: string | null;
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
}

export function HeroBento({
  slides,
  promos,
}: {
  slides: CampaignItem[];
  promos: CampaignItem[];
}) {
  const [idx, setIdx] = useState(0);
  const activeSlide = slides[idx] || slides[0];

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);

  return (
    <section className="container-editorial pt-6 pb-12 lg:pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 8-Col Hero Slider */}
        <div className="lg:col-span-8 relative aspect-[4/5] sm:aspect-[16/10] bg-[#141416] overflow-hidden">
          <SafeImage
            src={activeSlide?.imageUrl || '/images/banners/hero-1.webp'}
            alt={activeSlide?.title || 'Rosher Seasonal Archive'}
            fill
            priority
            sizes="(min-width:1024px) 66vw, 100vw"
            className="object-cover opacity-80 transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141416]/90 via-[#141416]/30 to-transparent" />

          <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-12 text-white">
            <p className="kicker text-[#D6C3A5] mb-3">{activeSlide?.kicker || 'AUTUMN / WINTER ARCHIVE'}</p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold max-w-2xl leading-[1.02]">
              {activeSlide?.title || 'Considered Tailoring. Built to Endure.'}
            </h1>
            {activeSlide?.subtitle && (
              <p className="mt-4 text-editorial text-white/85 max-w-lg">{activeSlide.subtitle}</p>
            )}
            <div className="mt-8 flex items-center justify-between">
              <Link
                href={activeSlide?.ctaHref || '/shop'}
                className="inline-flex min-h-[48px] items-center gap-3 bg-[#FAF9F6] px-8 text-[15px] font-medium uppercase tracking-[0.06em] text-[#141416] hover:bg-[#D6C3A5] transition-colors"
              >
                <span>{activeSlide?.ctaLabel || 'Shop Collection'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              {slides.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIdx((i) => (i - 1 + slides.length) % slides.length)}
                    aria-label="Previous slide"
                    className="flex h-12 w-12 items-center justify-center border border-white/35 text-white hover:bg-white hover:text-[#141416] transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIdx((i) => (i + 1) % slides.length)}
                    aria-label="Next slide"
                    className="flex h-12 w-12 items-center justify-center border border-white/35 text-white hover:bg-white hover:text-[#141416] transition-colors"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4-Col Stacked Side Promos */}
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
          {promos.slice(0, 2).map((promo, i) => (
            <Link
              key={promo.id}
              href={promo.ctaHref || '/shop'}
              className="group relative aspect-[16/10] lg:aspect-auto lg:h-full min-h-[240px] overflow-hidden bg-[#141416]"
            >
              <SafeImage
                src={promo.imageUrl || '/images/banners/promo-linen.webp'}
                alt={promo.title}
                fill
                sizes="(min-width:1024px) 33vw, 50vw"
                className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141416]/85 via-[#141416]/25 to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-between p-7 text-white">
                <span className="text-sm font-medium tracking-[0.08em] text-[#D6C3A5] tabular-nums">
                  0{i + 1}
                </span>
                <div>
                  <p className="kicker text-[#D6C3A5]">{promo.kicker}</p>
                  <h2 className="font-display text-2xl font-semibold mt-1">{promo.title}</h2>
                  <span className="mt-3 inline-flex items-center gap-2 text-sm uppercase tracking-[0.06em] text-white/90 group-hover:text-[#D6C3A5]">
                    {promo.ctaLabel || 'Explore'} <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TrustStrip() {
  const items = [
    { icon: Truck, title: 'Express Delivery', desc: 'Dispatch within 48h nationwide' },
    { icon: RefreshCw, title: '14-Day Size Exchange', desc: 'Instant size swap on all garments' },
    { icon: ShieldCheck, title: 'Verified Houses', desc: 'Vetted independent fashion labels' },
    { icon: Lock, title: 'Encrypted Checkout', desc: 'Stripe, SSLCommerz, bKash, Nagad, COD' },
  ];

  return (
    <section>
      <div className="border-y border-[#E7E5DF] bg-white">
        <div className="container-editorial grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E7E5DF]">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-4 px-5 py-7">
                <Icon className="h-5 w-5 text-[#8C6239] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.06em] text-[#141416]">
                    {item.title}
                  </p>
                  <p className="text-sm text-[#52525B] mt-1">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Oversized Typographic Moment */}
      <div className="container-editorial section-py border-b border-[#E7E5DF]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <p className="kicker text-[#8C6239] mb-4">ROSHER ARCHIVE MANIFESTO</p>
            <h2 className="font-display text-hero font-semibold text-[#141416]">
              Fewer pieces. Better cloth.
            </h2>
          </div>
          <div className="lg:col-span-4 space-y-5">
            <p className="text-editorial text-[#52525B]">
              Every garment is produced in measured batches by independent ateliers using traceable linen, khadi, wool, and vegetable-tanned leather.
            </p>
            <Link
              href="/about"
              className="inline-flex min-h-[48px] items-center gap-2 border border-[#141416] px-6 text-[15px] font-medium text-[#141416] hover:bg-[#141416] hover:text-white transition-colors"
            >
              Our Philosophy <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      <Marquee
        items={[
          'Independent Fashion Houses',
          'Small-Batch Tailoring',
          '14-Day Free Size Exchange',
          'Verified Craftsmanship',
          'Escrow Buyer Protection',
        ]}
      />
    </section>
  );
}

export function CategoryCarousel({
  categories,
}: {
  categories: Array<{ id: string; name: string; slug: string; imageUrl?: string | null; _count?: { products: number } }>;
}) {
  return (
    <section className="container-editorial section-py space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E7E5DF] pb-5">
        <div>
          <p className="kicker text-[#8C6239]">01 / COLLECTIONS</p>
          <h2 className="font-display text-section-title font-semibold text-[#141416] mt-2">
            Shop by Category
          </h2>
        </div>
        <Link
          href="/shop"
          className="inline-flex min-h-[44px] items-center text-[15px] uppercase tracking-[0.06em] text-[#141416] hover:text-[#8C6239]"
        >
          View All Archive
        </Link>
      </div>

      {/* Horizontal snap filmstrip on mobile/tablet, 6-col portrait grid on desktop */}
      <div className="flex lg:grid lg:grid-cols-6 gap-5 overflow-x-auto snap-x snap-mandatory scrollbar-minimal pb-2">
        {categories.slice(0, 6).map((cat) => (
          <Link
            key={cat.id}
            href={`/collections/${cat.slug}`}
            className="group shrink-0 w-[62vw] sm:w-[34vw] lg:w-auto snap-start block space-y-3"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F4F3EF]">
              <SafeImage
                src={cat.imageUrl || '/images/categories/men.webp'}
                alt={cat.name}
                fill
                sizes="(min-width:1024px) 16vw, 45vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-base font-medium text-[#141416] group-hover:text-[#8C6239] transition-colors">
                {cat.name}
              </span>
              <span className="text-sm text-[#71717A] tabular-nums">{cat._count?.products ?? 0}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function FlashSaleSection({
  endsAt,
  products,
}: {
  endsAt: string;
  products: ProductSummary[];
}) {
  const [secondsLeft, setSecondsLeft] = useState(18 * 3600);

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, Math.floor((new Date(endsAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [endsAt]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const lead = products[0];
  const rest = products.slice(1, 5);

  return (
    <section className="bg-[#141416] text-[#FAF9F6] section-py">
      <div className="container-editorial space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-white/15 pb-6">
          <div>
            <p className="kicker text-[#D6C3A5]">02 / LIMITED BATCH FLASH DROP</p>
            <h2 className="font-display text-section-title font-semibold mt-2">Deals of the Day</h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 font-display text-2xl font-semibold tabular-nums">
              <span className="border border-white/25 px-3 py-1.5">{hrs}</span>
              <span className="text-[#D6C3A5]">:</span>
              <span className="border border-white/25 px-3 py-1.5">{mins}</span>
              <span className="text-[#D6C3A5]">:</span>
              <span className="border border-white/25 px-3 py-1.5">{secs}</span>
            </div>
            <Link
              href="/shop?minDiscount=10"
              className="text-[15px] uppercase tracking-[0.06em] text-[#D6C3A5] hover:text-white"
            >
              View All
            </Link>
          </div>
        </div>

        {/* Asymmetric 5+7 split: 1 large feature deal + 4 secondary deals */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {lead && (
            <div className="lg:col-span-5 bg-[#FAF9F6] text-[#141416] p-5 flex flex-col justify-between">
              <ProductCard product={lead} indexLabel="01 / LEAD DROP" showUnitsBar />
            </div>
          )}
          <div className="lg:col-span-7 grid grid-cols-2 gap-5">
            {rest.map((product, i) => (
              <div key={product.id} className="bg-[#FAF9F6] text-[#141416] p-4">
                <ProductCard product={product} indexLabel={`0${i + 2}`} showUnitsBar />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CuratedShowcase({
  title,
  kicker,
  subcategories,
  products,
  reverse = false,
}: {
  title: string;
  kicker: string;
  subcategories: Array<{ label: string; filterKey: string }>;
  products: ProductSummary[];
  reverse?: boolean;
}) {
  const [activeSub, setActiveSub] = useState<string>('all');

  const filtered =
    activeSub === 'all'
      ? products
      : products.filter(
          (p) =>
            p.category.slug === activeSub ||
            p.title.toLowerCase().includes(activeSub.toLowerCase()),
        );

  const displayList = (filtered.length > 0 ? filtered : products).slice(0, 4);

  const Rail = (
    <div className="lg:col-span-4 border border-[#E7E5DF] bg-white p-8 flex flex-col justify-between space-y-8">
      <div className="space-y-2">
        <p className="kicker text-[#8C6239]">{kicker}</p>
        <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#141416]">{title}</h2>
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setActiveSub('all')}
          className={`w-full min-h-[48px] text-left px-4 text-[15px] transition-colors ${
            activeSub === 'all'
              ? 'bg-[#141416] text-white font-medium'
              : 'text-[#52525B] hover:bg-[#F4F3EF]'
          }`}
        >
          All Curated Pieces
        </button>
        {subcategories.map((sc) => (
          <button
            key={sc.filterKey}
            type="button"
            onClick={() => setActiveSub(sc.filterKey)}
            className={`w-full min-h-[48px] text-left px-4 text-[15px] transition-colors ${
              activeSub === sc.filterKey
                ? 'bg-[#141416] text-white font-medium'
                : 'text-[#52525B] hover:bg-[#F4F3EF]'
            }`}
          >
            {sc.label}
          </button>
        ))}
      </div>

      <Link
        href="/shop"
        className="inline-flex min-h-[44px] items-center gap-2 text-[15px] uppercase tracking-[0.06em] text-[#141416] hover:text-[#8C6239]"
      >
        <span>Explore Full Edit</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );

  const Grid = (
    <div className="lg:col-span-8 grid grid-cols-2 gap-6">
      {displayList.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );

  return (
    <section className="container-editorial py-12 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {reverse ? (
          <>
            {Grid}
            {Rail}
          </>
        ) : (
          <>
            {Rail}
            {Grid}
          </>
        )}
      </div>
    </section>
  );
}

export function LookbookBanners({ banners }: { banners: CampaignItem[] }) {
  return (
    <section className="space-y-6">
      {/* Full-bleed cinematic lookbook */}
      <Link
        href="/collections/women"
        className="group relative block h-[520px] sm:h-[640px] w-full overflow-hidden bg-[#141416]"
      >
        <SafeImage
          src="/images/lookbook/editorial-wide.webp"
          alt="Seasonal Lookbook"
          fill
          sizes="100vw"
          className="object-cover opacity-75 transition-transform duration-700 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141416]/85 via-transparent to-transparent" />
        <div className="container-editorial relative z-10 flex h-full flex-col justify-end pb-14 text-white">
          <p className="kicker text-[#D6C3A5]">SEASONAL CAMPAIGN</p>
          <h2 className="font-display text-section-title font-semibold mt-2 max-w-3xl">
            Architectural Drape &amp; Natural Fibers
          </h2>
          <span className="mt-5 inline-flex items-center gap-2 text-[15px] uppercase tracking-[0.06em] text-[#D6C3A5]">
            Explore Lookbook <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </Link>

      {/* 50/50 Editorial Split */}
      <div className="container-editorial py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.slice(0, 2).map((b) => (
            <Link
              key={b.id}
              href={b.ctaHref || '/shop'}
              className="group relative aspect-[16/11] overflow-hidden bg-[#141416]"
            >
              <SafeImage
                src={b.imageUrl || '/images/lookbook/tailoring.webp'}
                alt={b.title}
                fill
                sizes="(min-width:768px) 50vw, 100vw"
                className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141416]/85 via-transparent to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-end p-8 sm:p-10 text-white">
                <p className="kicker text-[#D6C3A5]">{b.kicker}</p>
                <h3 className="font-display text-3xl font-semibold mt-1">{b.title}</h3>
                {b.subtitle && <p className="text-base text-white/85 mt-2">{b.subtitle}</p>}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DiscoveryAndBrands({
  products,
  vendors,
}: {
  products: ProductSummary[];
  vendors: Array<{ id: string; storeName: string; slug: string; city?: string | null; ratingAvg?: string }>;
}) {
  const [tab, setTab] = useState('new_arrivals');

  const sorted = [...products].sort((a, b) => {
    if (tab === 'under_budget') return Number(a.basePrice) - Number(b.basePrice);
    if (tab === 'trending') return Number(b.ratingAvg) - Number(a.ratingAvg);
    if (tab === 'best_sellers') return b.reviewCount - a.reviewCount;
    return 0;
  });

  const filtered =
    tab === 'under_budget' ? sorted.filter((p) => Number(p.basePrice) <= 3500) : sorted;

  return (
    <section className="bg-white border-t border-[#E7E5DF] section-py">
      <div className="container-editorial space-y-16">
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="kicker text-[#8C6239]">03 / CURATED DISCOVERY</p>
              <h2 className="font-display text-section-title font-semibold text-[#141416] mt-2">
                Archive Selection
              </h2>
            </div>
            <Tabs
              activeId={tab}
              onChange={setTab}
              layoutId="home-discovery-tabs"
              tabs={[
                { id: 'new_arrivals', label: 'New Arrivals' },
                { id: 'best_sellers', label: 'Best Sellers' },
                { id: 'trending', label: 'Trending Now' },
                { id: 'under_budget', label: 'Under Budget' },
              ]}
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {(filtered.length > 0 ? filtered : products).slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>

        <div className="border-t border-[#E7E5DF] pt-12 space-y-6">
          <div className="flex items-center justify-between">
            <p className="kicker text-[#52525B]">Verified Partner Houses</p>
            <Link href="/vendors" className="text-[15px] uppercase tracking-[0.06em] text-[#141416] hover:text-[#8C6239]">
              All Brands
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {vendors.map((v, i) => (
              <Link
                key={v.id}
                href={`/stores/${v.slug}`}
                className="group border border-[#E7E5DF] bg-[#FAF9F6] p-6 hover:border-[#141416] transition-colors flex items-center justify-between"
              >
                <div>
                  <span className="text-sm text-[#8C6239] tabular-nums">0{i + 1}</span>
                  <p className="font-display text-xl font-semibold text-[#141416] group-hover:text-[#8C6239] transition-colors mt-1">
                    {v.storeName}
                  </p>
                  <p className="text-sm text-[#71717A] mt-1">{v.city || 'Dhaka'}</p>
                </div>
                <ArrowRight className="h-5 w-5 text-[#71717A] group-hover:text-[#141416] transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
