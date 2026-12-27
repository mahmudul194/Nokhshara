'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, m, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { Price } from '@/components/ui/Price';
import { ProductCard, type ProductCardData } from '@/components/storefront/ProductCard';
import { Marquee } from '@/components/ui/Marquee';
import { DURATION, EASE_OUT_EXPO, usePrefersReducedMotion } from '@/lib/motion';
import {
  ClipSide,
  ClipUp,
  DrawLine,
  FadeRise,
  MagneticButton,
  MaskWipe,
  ParallaxFrame,
  RotateIn,
  ScaleSettle,
  SlideFromLeft,
  SlideFromRight,
  StepStagger,
} from '@/components/motion/MotionPrimitives';
import { CurtainLink } from '@/components/motion/CurtainTransition';

const DEFAULT_HERO_SLIDES: HomeCampaignSlide[] = [
  {
    id: 'editorial-hero-1',
    title: 'Silk, Sun & Structure.',
    kicker: '01 / TERRACOTTA EDIT',
    subtitle: 'Fluid raw-silk tailoring shaped for warm light and unhurried movement.',
    imageUrl: '/images/banners/hero-hd-terracotta.webp',
    ctaLabel: 'Explore Women',
    ctaHref: '/collections/women',
  },
  {
    id: 'editorial-hero-2',
    title: 'Woven in Emerald & Craft.',
    kicker: '02 / ATELIER CAPSULE',
    subtitle: 'Champagne handloom textures layered with architectural dark wool.',
    imageUrl: '/images/banners/hero-hd-emerald.webp',
    ctaLabel: 'Shop Menswear',
    ctaHref: '/collections/men',
  },
  {
    id: 'editorial-hero-3',
    title: 'Cobalt Lines. Clean Utility.',
    kicker: '03 / OUTERWEAR ARCHIVE',
    subtitle: 'Cropped proportions and crisp cotton twill built for shifting seasons.',
    imageUrl: '/images/banners/hero-hd-cobalt.webp',
    ctaLabel: 'Shop Outerwear',
    ctaHref: '/collections/outerwear',
  },
  {
    id: 'editorial-hero-4',
    title: 'Golden Hour Tailoring.',
    kicker: '04 / SEASONAL STUDY',
    subtitle: 'Band-collar linen-wool jackets and breathable ivory shirting.',
    imageUrl: '/images/banners/hero-hd-ochre.webp',
    ctaLabel: 'Explore Archive',
    ctaHref: '/shop',
  },
];

const SLIDE_INTERVAL_MS = 4500;
const SLIDE_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

export interface HomeCampaignSlide {
  id: string;
  title: string;
  kicker?: string | null;
  subtitle?: string;
  imageUrl: string;
  linkUrl?: string;
  ctaHref?: string;
  ctaLabel?: string;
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
  promos: _promos,
}: {
  slides: HomeCampaignSlide[];
  promos?: HomeCampaignSlide[];
}) {
  const reduced = usePrefersReducedMotion();

  const heroSlides = useMemo(() => {
    const validCms = (slides || []).filter((s) => Boolean(s?.imageUrl));
    if (validCms.length >= 2) return validCms;
    const seen = new Set(validCms.map((s) => s.imageUrl));
    return [...validCms, ...DEFAULT_HERO_SLIDES.filter((d) => !seen.has(d.imageUrl))];
  }, [slides]);

  const count = heroSlides.length;
  // Append a clone of the first slide so advancing past the last slide loops forward seamlessly
  const extendedSlides = useMemo(
    () => (count > 1 ? [...heroSlides, { ...heroSlides[0], id: `${heroSlides[0].id}-clone` }] : heroSlides),
    [heroSlides, count],
  );

  const [trackIndex, setTrackIndex] = useState(0);
  const [instantReset, setInstantReset] = useState(false);
  const pointerStartX = useRef<number | null>(null);

  const safeIndex = count > 0 ? ((trackIndex % count) + count) % count : 0;
  const current = heroSlides[safeIndex] || DEFAULT_HERO_SLIDES[0];

  const nextSlide = useCallback(() => {
    if (count <= 1) return;
    setInstantReset(false);
    setTrackIndex((prev) => (prev >= count ? 1 : prev + 1));
  }, [count]);

  const prevSlide = useCallback(() => {
    if (count <= 1) return;
    setInstantReset(false);
    setTrackIndex((prev) => (prev <= 0 ? count - 1 : prev - 1));
  }, [count]);

  // Continuous auto-slide — never paused by cursor resting on the full-viewport hero
  useEffect(() => {
    if (count <= 1) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setInstantReset(false);
      setTrackIndex((prev) => (prev >= count ? 1 : prev + 1));
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [count]);

  // Re-enable smooth animation on the next frame after snapping from clone back to index 0
  useEffect(() => {
    if (!instantReset) return;
    const raf = requestAnimationFrame(() => setInstantReset(false));
    return () => cancelAnimationFrame(raf);
  }, [instantReset]);

  const handleTrackComplete = () => {
    if (count > 1 && trackIndex >= count) {
      setInstantReset(true);
      setTrackIndex(0);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(dx) > 48) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
  };

  const slideHref = current.linkUrl || current.ctaHref || '/shop';
  const ctaLabel = (href?: string) => {
    if (current.ctaLabel) return current.ctaLabel;
    if (!href) return 'Shop collection';
    if (href.includes('men') && !href.includes('women')) return 'Shop menswear';
    if (href.includes('women')) return 'Shop womenswear';
    if (href.includes('footwear')) return 'Shop footwear';
    if (href.includes('accessories')) return 'Shop accessories';
    return 'Shop collection';
  };

  const words = current.title.split(' ');

  return (
    <div className="w-full">
      <section
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label="Featured seasonal collections"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        data-hero-section
        onKeyDown={handleKeyDown}
        className="relative w-full h-[66svh] sm:h-[100svh] min-h-[480px] sm:min-h-[600px] max-h-[960px] overflow-hidden bg-[#141414] outline-none select-none"
      >
        {/* Permanently mounted seamless horizontal filmstrip — all slides preloaded */}
        <div className="absolute inset-0 overflow-hidden">
          <m.div
            animate={{ x: `-${trackIndex * 100}%` }}
            transition={
              instantReset
                ? { duration: 0 }
                : { duration: reduced ? 0.15 : 0.78, ease: SLIDE_EASE }
            }
            onAnimationComplete={handleTrackComplete}
            className="flex h-full w-full will-change-transform"
          >
            {extendedSlides.map((slide, idx) => {
              const slidePos = idx % count;
              const modelOnLeft = slidePos % 2 === 1;
              return (
                <div key={`${slide.id}-${idx}`} className="relative h-full w-full shrink-0 overflow-hidden">
                  <SafeImage
                    src={slide.imageUrl}
                    alt={slide.title}
                    fill
                    unoptimized
                    priority={idx === 0}
                    loading="eager"
                    decoding="sync"
                    sizes="100vw"
                    className={`object-cover ${modelOnLeft ? 'object-[28%_top]' : 'object-[72%_top]'}`}
                  />
                </div>
              );
            })}
          </m.div>
        </div>

        {/* Clean editorial fade for header and alternating left/right text legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,16,16,0.44) 0%, rgba(16,16,16,0.10) 26%, rgba(16,16,16,0.12) 68%, rgba(16,16,16,0.44) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] transition-opacity duration-700"
          style={{
            background:
              safeIndex % 2 === 1
                ? 'linear-gradient(270deg, rgba(16,16,16,0.52) 0%, rgba(16,16,16,0.20) 40%, rgba(16,16,16,0) 68%)'
                : 'linear-gradient(90deg, rgba(16,16,16,0.52) 0%, rgba(16,16,16,0.20) 40%, rgba(16,16,16,0) 68%)',
          }}
        />

        {/* Alternating asymmetric layout: odd slides align text left, even slides align text right */}
        <div className="relative z-10 h-full w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12 pt-[76px] pb-8 flex flex-col gap-6">
          <div className="flex-1" />

          <div
            className={`w-full flex ${
              safeIndex % 2 === 1 ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[490px] ${
                safeIndex % 2 === 1 ? 'text-right items-end flex flex-col' : 'text-left items-start flex flex-col'
              }`}
            >
              <AnimatePresence mode="wait">
                <m.div
                  key={current.id}
                  initial={reduced ? { opacity: 0 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: reduced ? 0.15 : 0.25 }}
                  className={`space-y-4 flex flex-col ${
                    safeIndex % 2 === 1 ? 'items-end text-right' : 'items-start text-left'
                  }`}
                >
                  {current.kicker && (
                    <m.p
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reduced ? 0.15 : 0.35, ease: EASE_OUT_EXPO }}
                      className="text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF]/80"
                    >
                      {current.kicker}
                    </m.p>
                  )}

                  <h1 className="font-display font-normal text-[clamp(2.75rem,5vw,4.75rem)] leading-[0.96] tracking-[-0.025em] text-[#FFFFFF] text-balance">
                    {words.map((word, idx) => (
                      <span key={`${word}-${idx}`} className="inline-block overflow-hidden mr-[0.2em] last:mr-0 align-bottom">
                        <m.span
                          className="inline-block will-change-transform"
                          initial={reduced ? { opacity: 0 } : { y: '105%', opacity: 0 }}
                          animate={{ y: '0%', opacity: 1 }}
                          transition={{
                            duration: reduced ? 0.15 : DURATION.section,
                            delay: reduced ? 0 : idx * 0.055,
                            ease: EASE_OUT_EXPO,
                          }}
                        >
                          {word}
                        </m.span>
                      </span>
                    ))}
                  </h1>

                  {current.subtitle && (
                    <m.p
                      initial={reduced ? { opacity: 0 } : { y: 12, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: reduced ? 0.15 : 0.45, delay: 0.12, ease: EASE_OUT_EXPO }}
                      className="text-[15px] sm:text-[16px] leading-[1.5] text-[#FFFFFF]/85 max-w-[390px] text-balance"
                    >
                      {current.subtitle}
                    </m.p>
                  )}

                  <m.div
                    initial={reduced ? { opacity: 0 } : { y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: reduced ? 0.15 : 0.45, delay: 0.2, ease: EASE_OUT_EXPO }}
                    className="pt-2"
                  >
                    <MagneticButton className="inline-block">
                      <CurtainLink
                        href={slideHref}
                        label={current.title}
                        data-cursor="EXPLORE"
                        className="group relative inline-flex h-[46px] items-center justify-center rounded-full border border-[#FFFFFF] bg-[#FFFFFF] px-7 text-[14px] font-semibold text-[#111111] transition-colors duration-300 hover:bg-transparent hover:text-[#FFFFFF] overflow-hidden"
                      >
                        <span className="relative inline-flex h-[20px] flex-col overflow-hidden leading-[20px]">
                          <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full">
                            {ctaLabel(slideHref)}
                          </span>
                          <span
                            aria-hidden="true"
                            className="block transition-transform duration-300 ease-out group-hover:-translate-y-full"
                          >
                            {ctaLabel(slideHref)}
                          </span>
                        </span>
                      </CurtainLink>
                    </MagneticButton>
                  </m.div>
                </m.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex-1 flex items-end justify-between">
            <div className="flex items-center gap-2">
              {heroSlides.map((s, idx) => (
                <span
                  key={s.id}
                  aria-hidden="true"
                  className={`h-[2px] transition-all duration-500 ${
                    idx === safeIndex ? 'w-10 bg-[#FFFFFF]' : 'w-4 bg-[#FFFFFF]/35'
                  }`}
                />
              ))}
            </div>
            <span className="text-[12px] tabular-nums tracking-[0.18em] text-[#FFFFFF]/80">
              {String(safeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </div>
        </div>
      </section>

      {/* Flush compact marquee bar immediately below hero */}
      <div className="w-full overflow-hidden bg-[#4E4A42] text-[#F5F4F0] border-b border-[#3F3B34] py-2.5">
        <div className="ticker-track">
          {Array.from({ length: 8 }, () => [
            '7-Day Easy Returns',
            '14-Day Size Exchange',
            'Verified Independent Ateliers',
            'Express Dispatch Across Bangladesh',
          ])
            .flat()
            .map((item, idx) => (
              <div key={`${item}-${idx}`} className="flex items-center shrink-0">
                <span className="px-6 text-[12px] font-medium tracking-[0.12em] uppercase whitespace-nowrap">
                  {item}
                </span>
                <span className="text-[#F5F4F0]/40 text-[10px] select-none">•</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

const WARDROBE_CARDS = [
  {
    index: '01',
    title: 'Camel Wrap Overcoat',
    category: 'Outerwear',
    image: '/images/products/coat-1.webp',
    href: '/collections/outerwear',
  },
  {
    index: '02',
    title: 'Midnight Tailored Blazer',
    category: 'Tailoring',
    image: '/images/products/blazer-3.webp',
    href: '/collections/blazers',
  },
  {
    index: '03',
    title: 'Sky Blue Wool Coat',
    category: 'Women',
    image: '/images/products/blazer-2.webp',
    href: '/collections/women',
  },
  {
    index: '04',
    title: 'Ivory Crochet Poncho',
    category: 'Knitwear',
    image: '/images/products/knit-2.webp',
    href: '/collections/knitwear',
  },
  {
    index: '05',
    title: 'Olive Utility Jacket',
    category: 'Outerwear',
    image: '/images/products/coat-2.webp',
    href: '/collections/outerwear',
  },
  {
    index: '06',
    title: 'Indigo Chambray Shirt',
    category: 'Shirts',
    image: '/images/products/shirt-1.webp',
    href: '/collections/shirts',
  },
];

export function RethinkWardrobeSection() {
  const reduced = usePrefersReducedMotion();
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [maxShift, setMaxShift] = useState(0);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    const measure = () => {
      if (!viewportRef.current || !trackRef.current) return;
      const shift = Math.max(0, trackRef.current.scrollWidth - viewportRef.current.clientWidth);
      setMaxShift(shift);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const x = useTransform(scrollYProgress, [0, 1], [0, -maxShift]);

  return (
    <section
      ref={runwayRef}
      aria-label="Rethink your wardrobe"
      className={`relative w-full bg-[#FFFFFF] border-b border-[#E5E3DC] ${
        reduced ? '' : 'lg:h-[260vh]'
      }`}
    >
      <div
        className={`w-full flex flex-col justify-between py-14 sm:py-16 lg:py-14 ${
          reduced ? '' : 'lg:sticky lg:top-0 lg:h-screen lg:overflow-x-clip'
        }`}
      >
        {/* Header row */}
        <div className="container-monolith flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8 lg:mb-10">
          <div className="space-y-3 max-w-xl">
            <h2 className="font-display font-normal uppercase text-[clamp(2.4rem,4.2vw,4rem)] leading-[0.98] tracking-[-0.025em] text-[#1D2023]">
              Rethink Your Wardrobe
            </h2>
            <p className="text-[16px] leading-[1.55] text-[#4A4A48]">
              Six enduring silhouettes built for daily wear. Scroll to move through the edit before continuing down.
            </p>
          </div>
          <CurtainLink
            href="/shop"
            label="Full Archive"
            className="inline-flex h-[46px] items-center justify-center bg-[#111111] px-7 text-[13px] font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-[#1B3B2B] shrink-0 self-start sm:self-auto"
          >
            Shop Now
          </CurtainLink>
        </div>

        {/* Desktop pinned scroll-driven horizontal track */}
        <div ref={viewportRef} className="hidden lg:block w-full overflow-hidden">
          <m.div
            ref={trackRef}
            style={reduced ? undefined : { x }}
            className="flex gap-6 pl-8 xl:pl-14 pr-14 w-max will-change-transform"
          >
            {WARDROBE_CARDS.map((card) => (
              <CurtainLink
                key={card.index}
                href={card.href}
                label={card.title}
                data-cursor="VIEW"
                className="group block w-[27vw] min-w-[300px] max-w-[400px] shrink-0 space-y-3.5"
              >
                <div className="relative w-full aspect-[3/4] max-h-[54vh] bg-[#EAE8E1] overflow-hidden">
                  <SafeImage
                    src={card.image}
                    alt={card.title}
                    fill
                    sizes="28vw"
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-3.5 top-3.5 bg-[#FFFFFF]/92 px-2.5 py-1 text-[12px] font-medium tabular-nums text-[#111111]">
                    {card.index}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-3 pt-1">
                  <div>
                    <p className="text-[12px] uppercase tracking-[0.14em] text-[#686865]">
                      {card.category}
                    </p>
                    <p className="font-display text-[24px] leading-tight text-[#111111] mt-0.5">
                      {card.title}
                    </p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-[#4A4A48] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1B3B2B]" />
                </div>
              </CurtainLink>
            ))}
          </m.div>
        </div>

        {/* Mobile / tablet native swipe carousel */}
        <div className="flex lg:hidden gap-4 overflow-x-auto snap-x snap-mandatory px-4 sm:px-6 pb-2 scrollbar-minimal">
          {WARDROBE_CARDS.map((card) => (
            <CurtainLink
              key={card.index}
              href={card.href}
              label={card.title}
              className="group block w-[74vw] sm:w-[44vw] shrink-0 snap-start space-y-3"
            >
              <div className="relative w-full aspect-[3/4] bg-[#EAE8E1] overflow-hidden">
                <SafeImage
                  src={card.image}
                  alt={card.title}
                  fill
                  sizes="(min-width:640px) 44vw, 74vw"
                  className="object-cover object-top"
                />
                <span className="absolute left-3 top-3 bg-[#FFFFFF]/92 px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#111111]">
                  {card.index}
                </span>
              </div>
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#686865]">
                    {card.category}
                  </p>
                  <p className="font-display text-[21px] leading-tight text-[#111111] mt-0.5">
                    {card.title}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#4A4A48]" />
              </div>
            </CurtainLink>
          ))}
        </div>

        <div className="h-2 lg:h-4" />
      </div>
    </section>
  );
}

const PINNED_COLLECTIONS = [
  {
    index: '01',
    kicker: 'Outerwear & Coats',
    meta: 'Double-Faced Wool / Limited Run',
    title: 'Warmth, cut with restraint.',
    description:
      'Architectural wrap silhouettes and structured wool layers tailored for shifting seasons without bulk.',
    cta: 'Shop Outerwear',
    href: '/collections/outerwear',
    image: '/images/products/coat-1.webp',
    alt: 'Camel belted wool wrap overcoat',
    bg: '#EAE5DC',
    fg: '#141416',
    muted: '#4B4740',
    rule: 'rgba(20, 20, 22, 0.14)',
    indexColor: 'rgba(20, 20, 22, 0.08)',
    btnClass: 'bg-[#141416] text-[#F5F4F0] hover:bg-[#1B3B2B]',
    reverse: false,
  },
  {
    index: '02',
    kicker: 'Knitwear & Layers',
    meta: 'Hand-Finished Cotton / Neutral Palette',
    title: 'Soft, never shapeless.',
    description:
      'Open-weave textures and breathable natural fibers designed to drape cleanly from morning to night.',
    cta: 'Shop Women',
    href: '/collections/women',
    image: '/images/products/knit-2.webp',
    alt: 'Ivory hand-knitted crochet fringe poncho',
    bg: '#161A18',
    fg: '#F5F4F0',
    muted: '#C8C5BC',
    rule: 'rgba(245, 244, 240, 0.16)',
    indexColor: 'rgba(245, 244, 240, 0.09)',
    btnClass: 'bg-[#F5F4F0] text-[#141416] hover:bg-[#EAE5DC]',
    reverse: true,
  },
  {
    index: '03',
    kicker: 'Tailoring & Shirts',
    meta: 'Supima Oxford / Everyday Structure',
    title: 'Sharp, never rigid.',
    description:
      'Crisp shirting and softened shoulders engineered to hold their line effortlessly through long hours.',
    cta: 'Shop Menswear',
    href: '/collections/men',
    image: '/images/products/shirt-2.webp',
    alt: 'Tailored blue striped oxford dress shirt',
    bg: '#D8D1C4',
    fg: '#141416',
    muted: '#4A463E',
    rule: 'rgba(20, 20, 22, 0.16)',
    indexColor: 'rgba(20, 20, 22, 0.08)',
    btnClass: 'bg-[#141416] text-[#F5F4F0] hover:bg-[#1B3B2B]',
    reverse: false,
  },
];

export function PinnedCollectionsSection() {
  return (
    <section aria-label="Featured collections" className="relative w-full">
      {PINNED_COLLECTIONS.map((item) => (
        <article
          key={item.index}
          style={{ backgroundColor: item.bg, color: item.fg, borderColor: item.rule }}
          className="sticky top-0 min-h-[100svh] sm:h-screen w-full border-t overflow-hidden grid grid-cols-1 lg:grid-cols-12 grid-rows-[42svh_1fr] lg:grid-rows-1"
        >
          {/* Text Half — print-lookbook composition with ghost numeral & hairline chrome */}
          <div
            className={`relative z-10 flex flex-col justify-between p-6 sm:p-10 lg:p-14 xl:p-16 lg:col-span-6 order-2 ${
              item.reverse ? 'lg:order-2' : 'lg:order-1'
            }`}
          >
            {/* Top hairline meta row */}
            <div
              style={{ borderColor: item.rule }}
              className="flex items-center justify-between border-b pb-4 text-[12px] uppercase tracking-[0.18em]"
            >
              <span className="font-semibold">{item.index} / {item.kicker}</span>
              <span style={{ color: item.muted }} className="hidden sm:inline">
                Archive 04
              </span>
            </div>

            {/* Center display moment */}
            <div className="relative py-6 lg:py-0 space-y-5">
              <span
                aria-hidden="true"
                style={{ color: item.indexColor }}
                className="hidden lg:block pointer-events-none select-none font-display leading-none text-[clamp(5.5rem,12vw,10.5rem)] tracking-[-0.04em] -mb-12"
              >
                {item.index}
              </span>
              <h2 className="relative font-display font-normal text-[clamp(2.5rem,5.2vw,4.75rem)] leading-[0.98] tracking-[-0.03em] max-w-[13ch]">
                {item.title}
              </h2>
              <p
                style={{ color: item.muted }}
                className="text-[15px] sm:text-[17px] leading-[1.6] max-w-[400px]"
              >
                {item.description}
              </p>
            </div>

            {/* Bottom hairline action bar */}
            <div
              style={{ borderColor: item.rule }}
              className="flex flex-wrap items-center justify-between gap-4 border-t pt-5"
            >
              <span
                style={{ color: item.muted }}
                className="text-[12px] uppercase tracking-[0.15em]"
              >
                {item.meta}
              </span>
              <CurtainLink
                href={item.href}
                label={item.kicker}
                className={`group inline-flex h-[48px] items-center gap-3 px-7 text-[13px] font-semibold uppercase tracking-[0.1em] transition-colors duration-200 ${item.btnClass}`}
              >
                <span>{item.cta}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </CurtainLink>
            </div>
          </div>

          {/* Image Half — crisp full-bleed 50% panel matching 3:4 portrait density */}
          <div
            className={`relative w-full h-full lg:col-span-6 overflow-hidden order-1 ${
              item.reverse ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            <SafeImage
              src={item.image}
              alt={item.alt}
              fill
              sizes="(min-width:1024px) 50vw, 100vw"
              className="object-cover object-top"
            />
          </div>
        </article>
      ))}
    </section>
  );
}

const GENDER_SPLIT_ITEMS = [
  {
    title: 'WOMEN',
    href: '/collections/women',
    image: '/images/women.avif',
    description: 'Quiet strength, careful detail, and a silhouette drawn for the way you actually dress.',
  },
  {
    title: 'MEN',
    href: '/collections/men',
    image: '/images/men.avif',
    description: 'Clean lines, easy confidence, and hard-wearing pieces built for the way you live.',
  },
];

export interface StorefrontSplitConfig {
  womenTitle?: string;
  womenSubtitle?: string;
  womenImage?: string;
  menTitle?: string;
  menSubtitle?: string;
  menImage?: string;
}

export function MenWomenSplit({ config }: { config?: StorefrontSplitConfig | null }) {
  const items = GENDER_SPLIT_ITEMS.map((item, idx) => {
    if (idx === 0) {
      return {
        ...item,
        title: config?.womenTitle?.trim() || item.title,
        description: config?.womenSubtitle?.trim() || item.description,
        image: config?.womenImage?.trim() || item.image,
      };
    }
    return {
      ...item,
      title: config?.menTitle?.trim() || item.title,
      description: config?.menSubtitle?.trim() || item.description,
      image: config?.menImage?.trim() || item.image,
    };
  });

  return (
    <section aria-label="Shop Women and Men" className="w-full bg-[#FFFFFF] py-1.5 px-0">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 w-full">
        {items.map((item, idx) => (
          <ClipUp key={item.title} delay={idx * 0.08} className="w-full">
            <CurtainLink
              href={item.href}
              label={item.title}
              data-cursor="EXPLORE"
              className="group relative block w-full aspect-[4/3] sm:aspect-[5/4] md:aspect-[4/3] min-h-[360px] lg:min-h-[540px] max-h-[760px] overflow-hidden bg-[#141414]"
            >
              <SafeImage
                src={item.image}
                alt={item.title}
                fill
                sizes="(min-width:768px) 50vw, 100vw"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0E0D]/92 via-[#0B0E0D]/30 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-8 sm:p-10 lg:p-12 flex flex-col items-center text-center text-[#FFFFFF]">
                <h2 className="font-display font-normal text-[clamp(2.25rem,3.6vw,3.5rem)] leading-none tracking-[0.06em] uppercase">
                  {item.title}
                </h2>
                <p className="mt-3 max-w-sm text-[15px] leading-[1.45] text-[#FFFFFF]/88 text-balance">
                  {item.description}
                </p>
              </div>
            </CurtainLink>
          </ClipUp>
        ))}
      </div>
    </section>
  );
}

export function CategoryCarousel({ categories }: { categories: HomeCategory[] }) {
  return (
    <section className="section-py border-b border-[#D2CFC5]">
      <div className="container-monolith space-y-10">
        <DrawLine />
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SlideFromLeft>
            <p className="kicker text-[#C84B31]">02 / Index</p>
            <h2 className="text-section-title mt-2">Shop by Category</h2>
          </SlideFromLeft>
          <SlideFromRight>
            <CurtainLink
              href="/shop"
              label="Full Archive"
              className="inline-flex items-center gap-2 text-[15px] font-medium text-[#1B3B2B] underline underline-offset-4"
            >
              View All Categories <ArrowRight className="h-4 w-4" />
            </CurtainLink>
          </SlideFromRight>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.slice(0, 8).map((cat, idx, arr) => {
            const isSeventhOfSeven = arr.length === 7 && idx === 6;
            const Wrapper = isSeventhOfSeven
              ? RotateIn
              : idx % 3 === 0
                ? ClipUp
                : idx % 3 === 1
                  ? ScaleSettle
                  : ClipSide;

            return (
              <Wrapper
                key={cat.id}
                delay={(idx % 4) * 0.05}
                className={isSeventhOfSeven ? 'col-span-2 md:col-span-2' : ''}
              >
                <CurtainLink
                  href={`/collections/${cat.slug}`}
                  label={cat.name}
                  data-cursor="VIEW"
                  className="group block space-y-3 h-full"
                >
                  <div
                    className={`relative bg-[#EAE8E1] overflow-hidden ${
                      isSeventhOfSeven ? 'aspect-[16/10] md:aspect-[2/1] lg:h-[calc(100%-3rem)]' : 'aspect-[3/4]'
                    }`}
                  >
                    <SafeImage
                      src={cat.imageUrl || '/images/categories/men.webp'}
                      alt={cat.name}
                      fill
                      sizes={isSeventhOfSeven ? '(min-width:768px) 48vw, 100vw' : '(min-width:768px) 24vw, 50vw'}
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                    />
                    <span className="absolute left-3 top-3 bg-[#F5F4F0]/95 px-2.5 py-1 text-[11px] font-semibold tabular-nums tracking-[0.14em] text-[#111111] transition-transform duration-300 group-hover:translate-x-1">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="relative flex items-center justify-between border-b border-[#D2CFC5] pb-2">
                    <span className="font-display text-2xl text-[#111111] group-hover:text-[#1B3B2B] transition-colors">
                      {cat.name}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#4A4A48] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C84B31]" />
                    <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#1B3B2B] origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100" />
                  </div>
                </CurtainLink>
              </Wrapper>
            );
          })}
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
            <MaskWipe wipeColor="#C84B31">
              <p className="kicker text-[#C84B31]">03 / Limited Allocation</p>
              <h2 className="text-section-title text-[#F5F4F0] mt-2">Deals of the Day</h2>
            </MaskWipe>
          </div>
          <div className="lg:col-span-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="kicker text-[#9A9890]">Window Closes In</p>
              <p className="font-display text-4xl tabular-nums text-[#F5F4F0] mt-1">{remaining}</p>
            </div>
            <CurtainLink
              href="/shop?minDiscount=10"
              label="Flash Sale"
              className="min-h-[48px] px-6 inline-flex items-center gap-2 bg-[#C84B31] text-white text-[15px] font-medium hover:bg-[#A63A23] transition-colors active:scale-[0.97]"
            >
              Shop Flash Sale <ArrowRight className="h-4 w-4" />
            </CurtainLink>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {products.slice(0, 4).map((p, idx) => (
            <StepStagger key={p.id} index={idx} columns={4}>
              <div className="bg-[#F5F4F0] p-3 text-[#111111]">
                <ProductCard product={p} />
              </div>
            </StepStagger>
          ))}
        </div>
      </div>
    </section>
  );
}

function NewArrivalCard({
  product,
  side,
  wrapperClass,
  reduced,
}: {
  product: ProductCardData;
  side: 'left' | 'right';
  wrapperClass: string;
  reduced: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });

  const dir = side === 'left' ? -1 : 1;
  const x = useTransform(scrollYProgress, [0, 1], [dir * 52, 0]);
  const rotate = useTransform(scrollYProgress, [0, 1], [dir * 3.5, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.45, 1], [0.25, 0.85, 1]);

  const primaryImg = product.images[0]?.url || '/images/products/shirt-1.webp';
  const secondaryImg = product.images[1]?.url || primaryImg;
  const baseNum = Number(product.basePrice);
  const saleVariant = product.variants.find(
    (v) =>
      v.salePrice !== null &&
      v.salePrice !== undefined &&
      Number(v.salePrice) > 0 &&
      Number(v.salePrice) < Number(v.price ?? baseNum),
  );
  const displayPrice = saleVariant ? Number(saleVariant.salePrice) : baseNum;
  const comparePrice = saleVariant
    ? Number(saleVariant.price ?? baseNum)
    : product.compareAtPrice
      ? Number(product.compareAtPrice)
      : null;

  return (
    <div ref={ref} className={wrapperClass}>
      <m.article
        style={reduced ? undefined : { x, rotate, scale, opacity }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        data-cursor="VIEW"
        className="group will-change-transform"
      >
        <CurtainLink
          href={`/product/${product.slug}`}
          label={product.title}
          className="block space-y-3"
        >
          <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F4F3EE]">
            <SafeImage
              src={primaryImg}
              alt={product.title}
              fill
              sizes="(min-width:1024px) 32vw, 72vw"
              className={`object-cover object-center transition-transform duration-700 ease-out ${
                hovered ? 'scale-[1.04]' : 'scale-100'
              }`}
            />
            {secondaryImg !== primaryImg && (
              <SafeImage
                src={secondaryImg}
                alt={`${product.title} alternate view`}
                fill
                sizes="(min-width:1024px) 32vw, 72vw"
                className={`object-cover object-center transition-opacity duration-500 ${
                  hovered ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </div>

          <div className="space-y-0.5 pt-0.5">
            <h3 className="text-[14px] sm:text-[15px] font-medium uppercase tracking-[0.04em] text-[#111111] group-hover:text-[#1B3B2B] transition-colors line-clamp-1">
              {product.title}
            </h3>
            <div className="flex items-baseline gap-2 text-[14px] tabular-nums">
              <Price amount={displayPrice} className="text-[#5C5B57] font-medium" />
              {comparePrice && comparePrice > displayPrice && (
                <Price amount={comparePrice} className="text-[#9A9890] line-through text-[13px]" />
              )}
            </div>
          </div>
        </CurtainLink>
      </m.article>
    </div>
  );
}

const NEW_ARRIVAL_SLOTS = [
  { side: 'left' as const, desktopClass: 'w-[86%] lg:w-[80%] mr-auto lg:mt-0' },
  { side: 'right' as const, desktopClass: 'w-[84%] lg:w-[76%] ml-auto mt-14 lg:mt-48' },
  { side: 'left' as const, desktopClass: 'w-[88%] lg:w-[82%] lg:ml-[2%] mt-14 lg:mt-20' },
  { side: 'right' as const, desktopClass: 'w-[84%] lg:w-[78%] ml-auto lg:mr-[2%] mt-14 lg:mt-36' },
  { side: 'left' as const, desktopClass: 'w-[82%] lg:w-[76%] mr-auto lg:ml-[2%] mt-14 lg:mt-24' },
  { side: 'right' as const, desktopClass: 'w-[88%] lg:w-[80%] ml-auto mt-14 lg:mt-32' },
];

export function NewArrivalsShowcase({
  products,
  href = '/shop?sort=newest',
}: {
  products: ProductCardData[];
  href?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const visible = products.slice(0, 6);
  if (visible.length === 0) return null;

  return (
    <section
      aria-label="New Arrivals"
      className="relative w-full bg-[#FFFFFF] border-b border-[#E5E3DC] overflow-x-clip py-20 lg:py-28"
    >
      {/* Mobile clean centered header (keeps cards unobstructed on narrow screens) */}
      <div className="md:hidden px-5 pb-12 text-center flex flex-col items-center">
        <p className="kicker text-[#C84B31] mb-2.5">04 / Latest Release</p>
        <h2 className="font-display font-normal uppercase leading-[0.94] tracking-[-0.02em] text-[#111111]">
          <span className="block text-[clamp(2.75rem,11vw,3.75rem)]">New</span>
          <span className="block text-[clamp(2.75rem,11vw,3.75rem)]">Arrivals</span>
        </h2>
        <CurtainLink
          href={href}
          label="New Arrivals"
          className="mt-5 inline-flex items-center gap-2 border-b border-[#111111] pb-1 text-[13px] font-medium uppercase tracking-[0.14em] text-[#111111]"
        >
          View All <ArrowRight className="h-3.5 w-3.5" />
        </CurtainLink>
      </div>

      {/* Desktop centered sticky title floating between the alternating left/right cards */}
      <div className="hidden md:flex pointer-events-none absolute inset-0 z-20 justify-center">
        <div className="sticky top-0 h-[100svh] flex flex-col items-center justify-center text-center px-6">
          <p className="kicker text-[#C84B31] mb-3">04 / Latest Release</p>
          <h2 className="font-display font-normal uppercase leading-[0.94] tracking-[-0.02em] text-[#111111] select-none">
            <span className="block text-[clamp(3.25rem,6vw,5.25rem)]">New</span>
            <span className="block text-[clamp(3.25rem,6vw,5.25rem)]">Arrivals</span>
          </h2>
          <CurtainLink
            href={href}
            label="New Arrivals"
            className="pointer-events-auto mt-7 inline-flex items-center gap-2 border-b border-[#111111] pb-1 text-[13px] font-medium uppercase tracking-[0.14em] text-[#111111] hover:text-[#1B3B2B] hover:border-[#1B3B2B] transition-colors"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </CurtainLink>
        </div>
      </div>

      {/* Mobile alternating left/right cascade */}
      <div className="md:hidden relative z-10 px-5 flex flex-col gap-12">
        {visible.map((product, idx) => (
          <NewArrivalCard
            key={product.id}
            product={product}
            side={idx % 2 === 0 ? 'left' : 'right'}
            wrapperClass={idx % 2 === 0 ? 'w-[80%] mr-auto' : 'w-[80%] ml-auto'}
            reduced={reduced}
          />
        ))}
      </div>

      {/* Desktop asymmetric two-column staggered showcase (cards glide inward from left & right on scroll) */}
      <div className="hidden md:grid relative z-10 max-w-[1440px] mx-auto px-8 lg:px-12 grid-cols-2 md:gap-x-36 lg:gap-x-60 xl:gap-x-72">
        <div className="flex flex-col">
          {visible
            .filter((_, idx) => idx % 2 === 0)
            .map((product, i) => {
              const slot = NEW_ARRIVAL_SLOTS[i * 2] || NEW_ARRIVAL_SLOTS[0];
              return (
                <NewArrivalCard
                  key={product.id}
                  product={product}
                  side="left"
                  wrapperClass={slot.desktopClass}
                  reduced={reduced}
                />
              );
            })}
        </div>

        <div className="flex flex-col mt-14 md:mt-0">
          {visible
            .filter((_, idx) => idx % 2 === 1)
            .map((product, i) => {
              const slot = NEW_ARRIVAL_SLOTS[i * 2 + 1] || NEW_ARRIVAL_SLOTS[1];
              return (
                <NewArrivalCard
                  key={product.id}
                  product={product}
                  side="right"
                  wrapperClass={slot.desktopClass}
                  reduced={reduced}
                />
              );
            })}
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
  variant = 'new',
}: {
  kicker: string;
  title: string;
  href: string;
  products: ProductCardData[];
  variant?: 'new' | 'best';
}) {
  return (
    <section className="section-py border-b border-[#D2CFC5]">
      <div className="container-monolith space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          {variant === 'new' ? (
            <SlideFromLeft>
              <p className="kicker text-[#1B3B2B]">{kicker}</p>
              <h2 className="text-section-title mt-2">{title}</h2>
            </SlideFromLeft>
          ) : (
            <FadeRise>
              <p className="kicker text-[#1B3B2B]">{kicker}</p>
              <h2 className="text-section-title mt-2">{title}</h2>
            </FadeRise>
          )}
          <CurtainLink
            href={href}
            label={title}
            className="min-h-[48px] px-6 inline-flex items-center gap-2 border border-[#111111] text-[15px] font-medium hover:bg-[#111111] hover:text-[#F5F4F0] transition-colors"
          >
            View Archive <ArrowRight className="h-4 w-4" />
          </CurtainLink>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {products.slice(0, 8).map((p, idx) =>
            variant === 'new' ? (
              idx % 2 === 0 ? (
                <ClipUp key={p.id} delay={(idx % 4) * 0.04}>
                  <ProductCard product={p} />
                </ClipUp>
              ) : (
                <FadeRise key={p.id} delay={(idx % 4) * 0.04}>
                  <ProductCard product={p} />
                </FadeRise>
              )
            ) : (
              <StepStagger key={p.id} index={idx} columns={4}>
                <ProductCard product={p} />
              </StepStagger>
            ),
          )}
        </div>
      </div>
    </section>
  );
}

export function LookbookSpread() {
  return (
    <section className="section-py border-b border-[#D2CFC5] bg-[#EAE8E1] overflow-hidden">
      <div className="container-monolith grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 relative aspect-[4/5] bg-[#D2CFC5] overflow-hidden group">
          <ClipSide className="h-full w-full">
            <CurtainLink
              href="/collections/shirts"
              label="Shirts & Linen"
              data-cursor="EXPLORE"
              className="block relative h-full w-full"
            >
              <ParallaxFrame className="relative h-full w-full" intensity={24}>
                <SafeImage
                  src="/images/lookbook/linen-study.webp"
                  alt="Natural Linen Study"
                  fill
                  sizes="(min-width:1024px) 48vw, 100vw"
                  className="object-cover transition-transform duration-1000 group-hover:scale-[1.04]"
                />
              </ParallaxFrame>
            </CurtainLink>
          </ClipSide>
        </div>
        <SlideFromRight className="lg:col-span-6 space-y-8 lg:pl-8">
          <p className="kicker text-[#C84B31]">05 / Editorial Monograph</p>
          <h2 className="text-section-title text-[#111111]">
            Woven for heat, cut for <span className="italic text-[#1B3B2B]">permanence</span>.
          </h2>
          <p className="text-editorial-lead">
            Independent Bangladeshi mills and Dhaka pattern houses working in small runs of raw khadi, Belgian flax, and vegetable-dyed cotton.
          </p>
          <div className="flex flex-wrap gap-4">
            <MagneticButton>
              <CurtainLink
                href="/collections/shirts"
                label="Shirts & Linen"
                className="min-h-[52px] px-8 inline-flex items-center gap-2 bg-[#1B3B2B] text-[#F5F4F0] text-[15px] font-medium hover:bg-[#132B1F]"
              >
                Explore Linen Study <ArrowRight className="h-4 w-4" />
              </CurtainLink>
            </MagneticButton>
            <Link
              href="/about"
              className="min-h-[52px] px-8 inline-flex items-center border border-[#111111] text-[15px] font-medium hover:bg-[#111111] hover:text-[#F5F4F0]"
            >
              Read Manifesto
            </Link>
          </div>
        </SlideFromRight>
      </div>
    </section>
  );
}

export function VendorSpotlight({ vendors }: { vendors: HomeVendor[] }) {
  const tickerItems = vendors.map((v) => `${v.storeName.toUpperCase()} — ${v.city || 'DHAKA'}`);

  return (
    <section className="border-b border-[#D2CFC5]">
      <Marquee items={tickerItems.length ? tickerItems : ['NOKSHARA ATELIER COLLECTIVE', 'VERIFIED DESIGN HOUSES', 'CURATED APPAREL ARCHIVE']} />
      <div className="container-monolith section-py space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <MaskWipe wipeColor="#1B3B2B">
            <p className="kicker text-[#1B3B2B]">06 / Independent Houses</p>
            <h2 className="text-section-title mt-2">Featured Ateliers</h2>
          </MaskWipe>
          <CurtainLink
            href="/vendors"
            label="Ateliers"
            className="inline-flex items-center gap-2 text-[15px] font-medium text-[#1B3B2B] underline underline-offset-4"
          >
            All Verified Ateliers <ArrowRight className="h-4 w-4" />
          </CurtainLink>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {vendors.slice(0, 3).map((v, idx) => {
            const CardReveal = idx === 0 ? RotateIn : idx === 1 ? ClipUp : ScaleSettle;
            return (
              <CardReveal key={v.id} delay={idx * 0.05}>
                <CurtainLink
                  href={`/stores/${v.slug}`}
                  label={v.storeName}
                  data-cursor="EXPLORE"
                  className="group border border-[#D2CFC5] bg-[#FFFFFF] overflow-hidden flex flex-col h-full"
                >
                  <div className="relative aspect-[16/10] bg-[#EAE8E1] overflow-hidden">
                    <SafeImage
                      src={v.bannerUrl || '/images/vendors/serein-cover.webp'}
                      alt={v.storeName}
                      fill
                      sizes="(min-width:768px) 32vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="p-6 space-y-3 flex-1 flex flex-col justify-between transition-transform duration-300 group-hover:-translate-y-0.5">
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
                      Visit Studio <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </CurtainLink>
              </CardReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
