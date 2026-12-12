'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, RefreshCw, ShieldCheck, Truck, Lock } from 'lucide-react';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Marquee } from '@/components/ui/Marquee';
import { Tabs } from '@/components/ui/Tabs';
import { EDITORIAL_EASE, fadeUpVariant, staggerContainerVariant } from '@/lib/motion';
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
    <section className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-6 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 8-Col Hero Slider */}
        <div className="lg:col-span-8 relative aspect-[4/5] sm:aspect-[16/11] bg-[#141416] overflow-hidden">
          <AnimatePresence mode="wait">
            {activeSlide && (
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0.4, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.4 }}
                transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
                className="absolute inset-0"
              >
                <Image
                  src={activeSlide.imageUrl || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1400&auto=format&fit=crop'}
                  alt={activeSlide.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141416]/85 via-[#141416]/25 to-transparent" />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-10 text-white">
            <p className="kicker text-[#D6C3A5] mb-2">{activeSlide?.kicker || 'SEASONAL ARCHIVE'}</p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold max-w-xl leading-[1.06]">
              {activeSlide?.title || 'Considered Tailoring. Built to Endure.'}
            </h1>
            {activeSlide?.subtitle && (
              <p className="mt-3 text-sm text-white/80 max-w-md">{activeSlide.subtitle}</p>
            )}
            <div className="mt-6 flex items-center justify-between">
              <Link
                href={activeSlide?.ctaHref || '/shop'}
                className="inline-flex h-11 items-center gap-2 bg-[#FAF9F6] px-6 text-xs font-medium uppercase tracking-[0.08em] text-[#141416] hover:bg-[#D6C3A5] transition-colors"
              >
                <span>{activeSlide?.ctaLabel || 'Shop Collection'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              {slides.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIdx((i) => (i - 1 + slides.length) % slides.length)}
                    aria-label="Previous slide"
                    className="flex h-9 w-9 items-center justify-center border border-white/30 text-white hover:bg-white hover:text-[#141416] transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIdx((i) => (i + 1) % slides.length)}
                    aria-label="Next slide"
                    className="flex h-9 w-9 items-center justify-center border border-white/30 text-white hover:bg-white hover:text-[#141416] transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4-Col Stacked Side Promos */}
        <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          {promos.slice(0, 2).map((promo, i) => (
            <Link
              key={promo.id}
              href={promo.ctaHref || '/shop'}
              className="group relative aspect-[16/10] lg:aspect-auto lg:h-full min-h-[210px] overflow-hidden bg-[#141416]"
            >
              <Image
                src={promo.imageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop'}
                alt={promo.title}
                fill
                sizes="(max-width: 1024px) 50vw, 33vw"
                className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141416]/85 via-[#141416]/20 to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-between p-6 text-white">
                <span className="text-[11px] font-medium tracking-[0.08em] text-[#D6C3A5] tabular-nums">
                  0{i + 1}
                </span>
                <div>
                  <p className="kicker text-[#D6C3A5]">{promo.kicker}</p>
                  <h2 className="font-display text-xl font-medium mt-1">{promo.title}</h2>
                  <span className="mt-2 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.08em] text-white/90 group-hover:text-[#D6C3A5]">
                    {promo.ctaLabel || 'Explore'} <ArrowRight className="h-3 w-3" />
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
    { icon: RefreshCw, title: '14-Day Free Size Exchange', desc: 'Instant size swap on all garments' },
    { icon: ShieldCheck, title: 'Verified Brand Authenticity', desc: 'Vetted independent fashion houses' },
    { icon: Lock, title: 'Encrypted Multi-Gateway', desc: 'Stripe, SSLCommerz, bKash, Nagad, COD' },
  ];

  return (
    <section className="space-y-0">
      <div className="border-y border-[#E7E5DF] bg-white">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-[#E7E5DF]">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5 px-5 py-6">
                <Icon className="h-4 w-4 text-[#8C6239] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#141416]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#71717A] mt-0.5">{item.desc}</p>
                </div>
              </div>
            );
          })}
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
    <section className="mx-auto max-w-[1440px] px-4 sm:px-8 py-14 space-y-8">
      <div className="flex items-end justify-between border-b border-[#E7E5DF] pb-4">
        <div>
          <p className="kicker text-[#8C6239]">01 / COLLECTIONS</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141416] mt-1">
            Shop by Category
          </h2>
        </div>
        <Link href="/shop" className="text-xs uppercase tracking-[0.08em] text-[#141416] hover:text-[#8C6239]">
          View All
        </Link>
      </div>

      <motion.div
        variants={staggerContainerVariant}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
      >
        {categories.slice(0, 6).map((cat) => (
          <motion.div key={cat.id} variants={fadeUpVariant}>
            <Link href={`/collections/${cat.slug}`} className="group block space-y-2.5">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F4F3EF]">
                <Image
                  src={cat.imageUrl || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=700&auto=format&fit=crop'}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 767px) 50vw, 16vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-[#141416] group-hover:text-[#8C6239] transition-colors">
                  {cat.name}
                </span>
                <span className="text-[11px] text-[#71717A] tabular-nums">
                  {cat._count?.products ?? 0}
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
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

  return (
    <section className="bg-[#141416] text-[#FAF9F6] py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-5">
          <div>
            <p className="kicker text-[#D6C3A5]">02 / LIMITED BATCH FLASH DROP</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-1">Deals of the Day</h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 font-display text-xl sm:text-2xl font-semibold tabular-nums">
              <span className="border border-white/20 px-2.5 py-1">{hrs}</span>
              <span className="text-[#D6C3A5]">:</span>
              <span className="border border-white/20 px-2.5 py-1">{mins}</span>
              <span className="text-[#D6C3A5]">:</span>
              <span className="border border-white/20 px-2.5 py-1">{secs}</span>
            </div>
            <Link
              href="/shop?minDiscount=10"
              className="text-xs uppercase tracking-[0.08em] text-[#D6C3A5] hover:text-white"
            >
              View All
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {products.slice(0, 5).map((product, i) => (
            <div key={product.id} className="bg-[#FAF9F6] text-[#141416] p-3">
              <ProductCard product={product} indexLabel={`0${i + 1}`} showUnitsBar />
            </div>
          ))}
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
}: {
  title: string;
  kicker: string;
  subcategories: Array<{ label: string; filterKey: string }>;
  products: ProductSummary[];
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

  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 border border-[#E7E5DF] bg-white p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <p className="kicker text-[#8C6239]">{kicker}</p>
            <h2 className="font-display text-2xl font-semibold text-[#141416]">{title}</h2>
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setActiveSub('all')}
              className={`w-full text-left px-3 py-2 text-sm transition-colors ${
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
                className={`w-full text-left px-3 py-2 text-sm transition-colors ${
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
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] text-[#141416] hover:text-[#8C6239]"
          >
            <span>Explore Full Edit</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="lg:col-span-9 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {displayList.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function LookbookBanners({ banners }: { banners: CampaignItem[] }) {
  return (
    <section className="mx-auto max-w-[1440px] px-4 sm:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.slice(0, 2).map((b) => (
          <Link
            key={b.id}
            href={b.ctaHref || '/shop'}
            className="group relative aspect-[16/10] overflow-hidden bg-[#141416]"
          >
            <Image
              src={b.imageUrl || 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1000&auto=format&fit=crop'}
              alt={b.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141416]/85 via-transparent to-transparent" />
            <div className="relative z-10 flex h-full flex-col justify-end p-8 text-white">
              <p className="kicker text-[#D6C3A5]">{b.kicker}</p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold mt-1">{b.title}</h3>
              {b.subtitle && <p className="text-sm text-white/80 mt-1">{b.subtitle}</p>}
            </div>
          </Link>
        ))}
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
    <section className="bg-white border-t border-[#E7E5DF] py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 space-y-12">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="kicker text-[#8C6239]">03 / CURATED DISCOVERY</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141416] mt-1">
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

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {(filtered.length > 0 ? filtered : products).slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>

        {/* Partner Stores Strip */}
        <div className="border-t border-[#E7E5DF] pt-10 space-y-6">
          <div className="flex items-center justify-between">
            <p className="kicker text-[#52525B]">Verified Partner Houses</p>
            <Link href="/vendors" className="text-xs uppercase tracking-[0.08em] text-[#141416] hover:text-[#8C6239]">
              All Brands
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {vendors.map((v) => (
              <Link
                key={v.id}
                href={`/stores/${v.slug}`}
                className="group border border-[#E7E5DF] bg-[#FAF9F6] p-4 hover:border-[#141416] transition-colors"
              >
                <p className="font-display text-sm font-semibold text-[#141416] group-hover:text-[#8C6239] transition-colors">
                  {v.storeName}
                </p>
                <p className="text-[11px] text-[#71717A] mt-1">{v.city || 'Dhaka'}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
