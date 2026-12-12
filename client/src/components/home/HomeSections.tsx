'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { ProductCard, type ProductCardData } from '@/components/storefront/ProductCard';
import { Marquee } from '@/components/ui/Marquee';

const HeroWebGLBackdrop = dynamic(
  () => import('./HeroWebGLBackdrop').then((m) => m.HeroWebGLBackdrop),
  { ssr: false },
);

export interface HomeCampaignSlide {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  linkUrl?: string;
}

export interface HomeCategory {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
}

export interface HomeVendor {
  id: string;
  storeName: string;
  slug: string;
  city?: string | null;
  bio?: string | null;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  ratingAvg?: string | number;
}

export function HeroBento({
  slides,
  promos,
}: {
  slides: HomeCampaignSlide[];
  promos: HomeCampaignSlide[];
}) {
  const main = slides[0] || {
    id: 'hero-1',
    title: 'Considered Tailoring',
    subtitle: 'Small-batch architectural garments from independent fashion houses.',
    imageUrl: '/images/banners/hero-main.webp',
    linkUrl: '/shop',
  };

  const promo1 = promos[0] || {
    id: 'promo-1',
    title: 'The Linen Edit',
    subtitle: 'CAPSULE 01',
    imageUrl: '/images/banners/promo-linen.webp',
    linkUrl: '/collections/shirts',
  };

  const promo2 = promos[1] || {
    id: 'promo-2',
    title: 'Leather Footwear',
    subtitle: 'CAPSULE 02',
    imageUrl: '/images/banners/promo-footwear.webp',
    linkUrl: '/collections/footwear',
  };

  return (
    <section className="relative border-b border-[#D2CFC5] bg-[#F5F4F0] overflow-hidden">
      <HeroWebGLBackdrop />

      <div className="container-monolith relative z-10 py-10 lg:py-16 space-y-10">
        {/* Oversized Typographic Curtain */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-b border-[#D2CFC5] pb-8">
          <div className="lg:col-span-9">
            <p className="kicker text-[#C84B31] mb-4">Autumn / Winter Archive 04</p>
            <h1 className="text-hero text-[#111111]">
              {main.title.split(' ')[0]}{' '}
              <span className="italic text-[#1B3B2B]">
                {main.title.split(' ').slice(1).join(' ') || 'Form'}
              </span>
            </h1>
          </div>
          <div className="lg:col-span-3 space-y-5">
            <p className="text-[16px] leading-relaxed text-[#4A4A48]">
              {main.subtitle}
            </p>
            <Link
              href={main.linkUrl || '/shop'}
              data-cursor="EXPLORE"
              className="inline-flex min-h-[52px] w-full items-center justify-between bg-[#1B3B2B] px-6 text-[15px] font-medium text-[#F5F4F0] hover:bg-[#132B1F] transition-colors"
            >
              <span>Shop Collection</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Asymmetric 8+4 Photographic Monolith Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Link
            href={main.linkUrl || '/shop'}
            data-cursor="VIEW"
            className="lg:col-span-8 relative aspect-[4/3] lg:aspect-[16/10] bg-[#EAE8E1] overflow-hidden group"
          >
            <SafeImage
              src={main.imageUrl}
              alt={main.title}
              fill
              priority
              sizes="(min-width:1280px) 66vw, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            />
          </Link>

          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
            {[promo1, promo2].map((p, i) => (
              <Link
                key={p.id}
                href={p.linkUrl || '/shop'}
                data-cursor="EXPLORE"
                className="relative aspect-[16/10] lg:aspect-auto lg:h-full min-h-[210px] bg-[#161A18] overflow-hidden group"
              >
                <SafeImage
                  src={p.imageUrl}
                  alt={p.title}
                  fill
                  sizes="(min-width:1280px) 30vw, 50vw"
                  className="object-cover opacity-85 transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#161A18]/85 via-[#161A18]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between text-[#F5F4F0]">
                  <div>
                    <p className="kicker text-[#C84B31]">0{i + 1} / {p.subtitle || 'Capsule'}</p>
                    <p className="font-display text-3xl mt-1">{p.title}</p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustStrip() {
  const pillars = [
    { num: '01', title: 'Express Dispatch', detail: '48-hour fulfillment from studio to door' },
    { num: '02', title: '14-Day Size Exchange', detail: 'Instant complimentary size swaps' },
    { num: '03', title: 'Verified Ateliers', detail: 'KYC-approved independent fashion houses' },
    { num: '04', title: 'Escrow Checkout', detail: 'SSLCommerz, bKash, Nagad, Stripe & COD' },
  ];

  return (
    <section className="border-b border-[#D2CFC5] bg-[#FFFFFF]">
      <div className="container-monolith grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#D2CFC5]">
        {pillars.map((p) => (
          <div key={p.num} className="py-7 sm:px-6 first:sm:pl-0 last:sm:pr-0 space-y-1.5">
            <p className="kicker text-[#1B3B2B]">{p.num} / {p.title}</p>
            <p className="text-[15px] text-[#4A4A48]">{p.detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function CategoryCarousel({ categories }: { categories: HomeCategory[] }) {
  return (
    <section className="section-py border-b border-[#D2CFC5]">
      <div className="container-monolith space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="kicker text-[#C84B31]">02 / Index</p>
            <h2 className="text-section-title mt-2">Shop by Category</h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-[15px] font-medium text-[#1B3B2B] underline underline-offset-4"
          >
            View All Categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.slice(0, 8).map((cat, idx) => (
            <Link
              key={cat.id}
              href={`/collections/${cat.slug}`}
              data-cursor="VIEW"
              className="group block space-y-3"
            >
              <div className="relative aspect-[3/4] bg-[#EAE8E1] overflow-hidden">
                <SafeImage
                  src={cat.imageUrl || '/images/categories/men.webp'}
                  alt={cat.name}
                  fill
                  sizes="(min-width:768px) 24vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <span className="absolute left-3 top-3 bg-[#F5F4F0]/95 px-2.5 py-1 text-[11px] font-semibold tabular-nums tracking-[0.14em] text-[#111111]">
                  0{idx + 1}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-[#D2CFC5] pb-2">
                <span className="font-display text-2xl text-[#111111] group-hover:text-[#1B3B2B]">
                  {cat.name}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#4A4A48] group-hover:text-[#C84B31]" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FlashDealsSection({
  products,
  endsAt,
}: {
  products: ProductCardData[];
  endsAt?: string;
}) {
  const [remaining, setRemaining] = useState('04 : 18 : 32');

  useEffect(() => {
    const target = endsAt ? new Date(endsAt).getTime() : Date.now() + 5 * 3600 * 1000;
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      const hrs = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const mins = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const secs = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      setRemaining(`${hrs} : ${mins} : ${secs}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endsAt]);

  return (
    <section className="section-py bg-[#161A18] text-[#F5F4F0] border-b border-[#2A302C]">
      <div className="container-monolith space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#2A302C] pb-8">
          <div className="lg:col-span-7">
            <p className="kicker text-[#C84B31]">03 / Limited Allocation</p>
            <h2 className="text-section-title text-[#F5F4F0] mt-2">Deals of the Day</h2>
          </div>
          <div className="lg:col-span-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="kicker text-[#9A9890]">Window Closes In</p>
              <p className="font-display text-4xl tabular-nums text-[#F5F4F0] mt-1">{remaining}</p>
            </div>
            <Link
              href="/shop?minDiscount=10"
              className="min-h-[48px] px-6 inline-flex items-center gap-2 bg-[#C84B31] text-white text-[15px] font-medium hover:bg-[#A63A23] transition-colors"
            >
              Shop Flash Sale <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {products.slice(0, 4).map((p) => (
            <div key={p.id} className="bg-[#F5F4F0] p-3 text-[#111111]">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function EditorialProductGrid({
  kicker,
  title,
  href,
  products,
}: {
  kicker: string;
  title: string;
  href: string;
  products: ProductCardData[];
}) {
  return (
    <section className="section-py border-b border-[#D2CFC5]">
      <div className="container-monolith space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="kicker text-[#1B3B2B]">{kicker}</p>
            <h2 className="text-section-title mt-2">{title}</h2>
          </div>
          <Link
            href={href}
            className="min-h-[48px] px-6 inline-flex items-center gap-2 border border-[#111111] text-[15px] font-medium hover:bg-[#111111] hover:text-[#F5F4F0] transition-colors"
          >
            View Archive <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {products.slice(0, 8).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function LookbookSpread() {
  return (
    <section className="section-py border-b border-[#D2CFC5] bg-[#EAE8E1]">
      <div className="container-monolith grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 relative aspect-[4/5] bg-[#D2CFC5] overflow-hidden">
          <SafeImage
            src="/images/lookbook/linen-study.webp"
            alt="Natural Linen Study"
            fill
            sizes="(min-width:1024px) 48vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="lg:col-span-6 space-y-8 lg:pl-8">
          <p className="kicker text-[#C84B31]">05 / Editorial Monograph</p>
          <h2 className="text-section-title text-[#111111]">
            Woven for heat, cut for <span className="italic text-[#1B3B2B]">permanence</span>.
          </h2>
          <p className="text-editorial-lead">
            Independent Bangladeshi mills and Dhaka pattern houses working in small runs of raw khadi, Belgian flax, and vegetable-dyed cotton.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/collections/shirts"
              className="min-h-[52px] px-8 inline-flex items-center gap-2 bg-[#1B3B2B] text-[#F5F4F0] text-[15px] font-medium hover:bg-[#132B1F]"
            >
              Explore Linen Study <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/about"
              className="min-h-[52px] px-8 inline-flex items-center border border-[#111111] text-[15px] font-medium hover:bg-[#111111] hover:text-[#F5F4F0]"
            >
              Read Manifesto
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function VendorSpotlight({ vendors }: { vendors: HomeVendor[] }) {
  const tickerItems = vendors.map((v) => `${v.storeName.toUpperCase()} — ${v.city || 'DHAKA'}`);

  return (
    <section className="border-b border-[#D2CFC5]">
      <Marquee items={tickerItems.length ? tickerItems : ['SEREIN STUDIO', 'NOOR & LOOM', 'MONOLITH WEAR']} />
      <div className="container-monolith section-py space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="kicker text-[#1B3B2B]">06 / Independent Houses</p>
            <h2 className="text-section-title mt-2">Featured Ateliers</h2>
          </div>
          <Link
            href="/vendors"
            className="inline-flex items-center gap-2 text-[15px] font-medium text-[#1B3B2B] underline underline-offset-4"
          >
            All Verified Ateliers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {vendors.slice(0, 3).map((v) => (
            <Link
              key={v.id}
              href={`/stores/${v.slug}`}
              data-cursor="EXPLORE"
              className="group border border-[#D2CFC5] bg-[#FFFFFF] overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-[#EAE8E1] overflow-hidden">
                <SafeImage
                  src={v.bannerUrl || '/images/vendors/serein-cover.webp'}
                  alt={v.storeName}
                  fill
                  sizes="(min-width:768px) 32vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="kicker text-[#C84B31]">{v.city || 'Dhaka'}</span>
                    <span className="text-[14px] tabular-nums text-[#4A4A48]">
                      Rating {Number(v.ratingAvg || 4.8).toFixed(1)}
                    </span>
                  </div>
                  <h3 className="font-display text-3xl text-[#111111] mt-2 group-hover:text-[#1B3B2B]">
                    {v.storeName}
                  </h3>
                  <p className="text-[15px] text-[#4A4A48] mt-2 line-clamp-2">{v.bio}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 pt-4 text-[14px] font-medium text-[#1B3B2B]">
                  Visit Studio <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
