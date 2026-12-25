'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { useAuthStore } from '@/stores/authStore';
import { adminRoute } from '@/lib/admin-path';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { LogoutButton } from './LogoutButton';
import { DURATION, EASE_OUT_EXPO, SOFT_SPRING, STAGGER } from '@/lib/motion';
import { CurtainLink } from '@/components/motion/CurtainTransition';

const NAV_CATEGORIES = [
  {
    index: '01',
    label: 'Men',
    href: '/collections/men',
    image: '/images/categories/men.webp',
    subcats: [
      { label: 'Shirts & Linen', href: '/collections/shirts' },
      { label: 'Tailored Trousers', href: '/collections/trousers' },
      { label: 'Outerwear', href: '/collections/outerwear' },
      { label: 'All Menswear', href: '/shop?gender=Men' },
    ],
  },
  {
    index: '02',
    label: 'Women',
    href: '/collections/women',
    image: '/images/categories/women.webp',
    subcats: [
      { label: 'Blazers & Tailoring', href: '/collections/blazers' },
      { label: 'Knitwear', href: '/collections/knitwear' },
      { label: 'Dresses & Separates', href: '/collections/women' },
      { label: 'All Womenswear', href: '/shop?gender=Women' },
    ],
  },
  {
    index: '03',
    label: 'Footwear',
    href: '/collections/footwear',
    image: '/images/categories/footwear.webp',
    subcats: [
      { label: 'Leather Derbies', href: '/collections/footwear' },
      { label: 'Boots & Loafers', href: '/shop?category=footwear' },
    ],
  },
  {
    index: '04',
    label: 'Accessories',
    href: '/collections/accessories',
    image: '/images/categories/accessories.webp',
    subcats: [
      { label: 'Bags & Totes', href: '/collections/accessories' },
      { label: 'Scarves & Belts', href: '/shop?category=accessories' },
    ],
  },
  {
    index: '05',
    label: 'Sale',
    href: '/shop?minDiscount=10',
    image: '/images/lookbook/tailoring.webp',
    subcats: [
      { label: 'Flash Deals', href: '/shop?minDiscount=10' },
      { label: 'Under BDT 3,500', href: '/shop?maxPrice=3500' },
    ],
  },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartBounce, setCartBounce] = useState(false);

  const user = useAuthStore((s) => s.user);
  const cartItems = useCartStore((s) => s.items);
  const openCart = useUiStore((s) => s.openCart);
  const openSearch = useUiStore((s) => s.openSearch);

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const prevCount = useRef(cartCount);
  const lastY = useRef(0);

  useEffect(() => {
    if (cartCount > prevCount.current) {
      setCartBounce(true);
      const t = setTimeout(() => setCartBounce(false), 380);
      prevCount.current = cartCount;
      return () => clearTimeout(t);
    }
    prevCount.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y > 140 && y > lastY.current + 6) {
        setHidden(true);
        setHoveredCat(null);
      } else if (y < lastY.current - 6 || y < 80) {
        setHidden(false);
      }
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isHome = pathname === '/';
  const overlayHero = isHome && !scrolled && !hoveredCat;

  const activeCategory = NAV_CATEGORIES.find((c) => c.label === hoveredCat);
  const portalHref =
    user?.role === 'admin'
      ? adminRoute('dashboard')
      : user?.role === 'vendor'
        ? '/vendor/dashboard'
        : '/account';

  return (
    <>
    <m.header
      initial={false}
      animate={{ y: hidden ? '-100%' : '0%' }}
      transition={{ duration: DURATION.ui, ease: EASE_OUT_EXPO }}
      onMouseLeave={() => setHoveredCat(null)}
      className={`sticky top-0 z-40 transition-colors duration-300 ${isHome ? '-mb-[76px]' : ''} ${
        overlayHero
          ? 'border-b border-transparent bg-transparent text-[#FFFFFF]'
          : scrolled
            ? 'border-b border-[#D2CFC5] bg-[#F5F4F0]/98 backdrop-blur-md text-[#111111]'
            : 'border-b border-[#D2CFC5] bg-[#F5F4F0]/95 backdrop-blur-md text-[#111111]'
      }`}
    >
      <div className="container-monolith flex h-[76px] items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open archive menu"
            className={`lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center transition-colors ${
              overlayHero ? 'text-[#FFFFFF] hover:text-[#EAE8E1]' : 'text-[#111111] hover:text-[#1B3B2B]'
            }`}
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link
            href="/"
            className={`font-display text-3xl sm:text-4xl tracking-[-0.03em] leading-none shrink-0 transition-colors ${
              overlayHero ? 'text-[#FFFFFF]' : 'text-[#111111]'
            }`}
          >
            NOKSHARA
          </Link>
        </div>

        <nav
          className={`hidden lg:flex items-center h-full transition-colors ${
            overlayHero ? 'gap-1' : 'divide-x divide-[#D2CFC5] border-x border-[#D2CFC5]'
          }`}
        >
          {NAV_CATEGORIES.map((cat) => {
            const active = hoveredCat === cat.label || pathname.startsWith(cat.href.split('?')[0]);
            return (
              <CurtainLink
                key={cat.label}
                href={cat.href}
                label={cat.label}
                onMouseEnter={() => setHoveredCat(cat.label)}
                className={`relative flex items-center gap-2 px-3.5 xl:px-5 h-full text-[15px] font-medium transition-colors ${
                  overlayHero
                    ? 'text-[#FFFFFF]/90 hover:text-[#FFFFFF]'
                    : cat.label === 'Sale'
                      ? 'text-[#C84B31]'
                      : active
                        ? 'text-[#1B3B2B] bg-[#EAE8E1]/60'
                        : 'text-[#111111] hover:text-[#1B3B2B]'
                }`}
              >
                {!overlayHero && (
                  <span className="text-[11px] tabular-nums text-[#686865]">{cat.index}</span>
                )}
                <span>{cat.label}</span>
                {active && (
                  <m.span
                    layoutId="header-active-bar"
                    transition={SOFT_SPRING}
                    className={`absolute inset-x-0 bottom-0 h-[2px] ${overlayHero ? 'bg-[#FFFFFF]' : 'bg-[#C84B31]'}`}
                  />
                )}
              </CurtainLink>
            );
          })}
          <CurtainLink
            href="/vendors"
            label="Ateliers"
            onMouseEnter={() => setHoveredCat(null)}
            className={`relative flex items-center gap-2 px-3.5 xl:px-5 h-full text-[15px] font-medium transition-colors ${
              overlayHero
                ? 'text-[#FFFFFF]/90 hover:text-[#FFFFFF]'
                : pathname.startsWith('/vendors')
                  ? 'text-[#1B3B2B]'
                  : 'text-[#4A4A48] hover:text-[#1B3B2B]'
            }`}
          >
            {!overlayHero && (
              <span className="text-[11px] tabular-nums text-[#686865]">06</span>
            )}
            <span>Ateliers</span>
            {pathname.startsWith('/vendors') && (
              <m.span
                layoutId="header-active-bar"
                transition={SOFT_SPRING}
                className={`absolute inset-x-0 bottom-0 h-[2px] ${overlayHero ? 'bg-[#FFFFFF]' : 'bg-[#C84B31]'}`}
              />
            )}
          </CurtainLink>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search catalog"
            className={`flex min-h-[42px] min-w-[42px] items-center justify-center gap-2 sm:px-4 text-[14px] transition-colors cursor-pointer ${
              overlayHero
                ? 'sm:rounded-full sm:border sm:border-white/25 sm:bg-white/10 sm:backdrop-blur-md text-[#FFFFFF] hover:bg-white/20'
                : 'sm:border sm:border-[#D2CFC5] sm:bg-[#FFFFFF] text-[#4A4A48] hover:border-[#1B3B2B] hover:text-[#111111]'
            }`}
          >
            <Search className="h-5 w-5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Search items...</span>
          </button>

          <Link
            href="/account/wishlist"
            aria-label="Wishlist"
            className={`hidden sm:flex min-h-[44px] min-w-[44px] items-center justify-center transition-colors ${
              overlayHero ? 'text-[#FFFFFF] hover:text-[#EAE8E1]' : 'text-[#111111] hover:text-[#1B3B2B]'
            }`}
          >
            <Heart className="h-5 w-5" />
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((o) => !o)}
              aria-label="Account menu"
              className={`flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 px-1.5 transition-colors cursor-pointer ${
                overlayHero ? 'text-[#FFFFFF] hover:text-[#EAE8E1]' : 'text-[#111111] hover:text-[#1B3B2B]'
              }`}
            >
              <User className="h-5 w-5" />
              {user && (
                <span className="hidden xl:inline text-[15px] font-medium">
                  {user.fullName.split(' ')[0]}
                </span>
              )}
            </button>

            <AnimatePresence>
              {accountOpen && (
                <m.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: DURATION.micro, ease: EASE_OUT_EXPO }}
                  onMouseLeave={() => setAccountOpen(false)}
                  className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] border border-[#D2CFC5] bg-[#FFFFFF] p-5 space-y-3 z-50"
                >
                  {user ? (
                    <>
                      <div className="border-b border-[#D2CFC5] pb-3">
                        <p className="text-[16px] font-medium text-[#111111] truncate">{user.fullName}</p>
                        <p className="kicker text-[#1B3B2B] mt-1">{user.role}</p>
                      </div>
                      <Link
                        href={portalHref}
                        onClick={() => setAccountOpen(false)}
                        className="block py-1.5 text-[15px] text-[#111111] hover:text-[#C84B31]"
                      >
                        Open Dashboard
                      </Link>
                      <Link
                        href="/account/orders"
                        onClick={() => setAccountOpen(false)}
                        className="block py-1.5 text-[15px] text-[#4A4A48] hover:text-[#111111]"
                      >
                        Orders & Returns
                      </Link>
                      <div className="border-t border-[#D2CFC5] pt-2">
                        <LogoutButton className="w-full text-left py-1.5 text-[15px] text-[#B71C1C]" />
                      </div>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setAccountOpen(false)}
                        className="flex min-h-[48px] w-full items-center justify-center bg-[#1B3B2B] text-[#F5F4F0] text-[15px] font-medium"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setAccountOpen(false)}
                        className="flex min-h-[48px] w-full items-center justify-center border border-[#D2CFC5] text-[#111111] text-[15px] font-medium hover:border-[#111111]"
                      >
                        Create Account
                      </Link>
                    </>
                  )}
                </m.div>
              )}
            </AnimatePresence>
          </div>

          <m.button
            type="button"
            data-cart-target
            onClick={openCart}
            aria-label="Open bag"
            animate={cartBounce ? { scale: [1, 1.16, 1] } : { scale: 1 }}
            transition={{ duration: DURATION.ui, ease: EASE_OUT_EXPO }}
            className={`flex min-h-[44px] items-center gap-2 px-3 sm:px-4 transition-colors cursor-pointer overflow-hidden ${
              overlayHero
                ? 'rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[#FFFFFF] hover:bg-white/25'
                : 'bg-[#1B3B2B] text-[#F5F4F0] hover:bg-[#132B1F]'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <AnimatePresence mode="popLayout" initial={false}>
              <m.span
                key={cartCount}
                initial={{ y: -12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 12, opacity: 0 }}
                transition={{ duration: DURATION.micro }}
                className="text-[14px] font-medium tabular-nums inline-block"
              >
                ({cartCount})
              </m.span>
            </AnimatePresence>
          </m.button>
        </div>
      </div>

      {/* Desktop Mega-Menu with Staggered Links & Cross-fade Image */}
      <AnimatePresence>
        {activeCategory && (
          <m.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: DURATION.ui, ease: EASE_OUT_EXPO }}
            className="hidden lg:block border-t border-[#D2CFC5] bg-[#FFFFFF]"
          >
            <div className="container-monolith py-10 grid grid-cols-12 gap-8 items-center">
              <div className="col-span-3 space-y-3">
                <p className="kicker text-[#C84B31]">Index {activeCategory.index}</p>
                <h3 className="font-display text-4xl text-[#111111]">{activeCategory.label}</h3>
                <Link
                  href={activeCategory.href}
                  onClick={() => setHoveredCat(null)}
                  className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1B3B2B] underline underline-offset-4"
                >
                  Explore Archive <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="col-span-5 grid grid-cols-2 gap-4">
                {activeCategory.subcats.map((sub, i) => (
                  <m.div
                    key={sub.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: DURATION.ui, delay: i * STAGGER.list, ease: EASE_OUT_EXPO }}
                  >
                    <Link
                      href={sub.href}
                      onClick={() => setHoveredCat(null)}
                      className="block border-b border-[#D2CFC5] py-3 text-[16px] text-[#111111] hover:text-[#C84B31] hover:border-[#C84B31] transition-colors"
                    >
                      {sub.label}
                    </Link>
                  </m.div>
                ))}
              </div>
              <div className="col-span-4 relative aspect-[4/3] overflow-hidden bg-[#EAE8E1]">
                <AnimatePresence mode="wait">
                  <m.div
                    key={activeCategory.image}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: DURATION.ui, ease: EASE_OUT_EXPO }}
                    className="relative h-full w-full"
                  >
                    <SafeImage
                      src={activeCategory.image}
                      alt={activeCategory.label}
                      fill
                      sizes="400px"
                      className="object-cover"
                    />
                  </m.div>
                </AnimatePresence>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </m.header>

      {/* Mobile Navigation Drawer (outside m.header so transform/backdrop-blur never clips fixed inset-0) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: DURATION.ui }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#161A18]/50"
            />
            <m.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: DURATION.ui, ease: EASE_OUT_EXPO }}
              className="relative z-10 flex h-full w-full max-w-[340px] flex-col bg-[#F5F4F0] p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#D2CFC5] pb-4">
                <span className="font-display text-2xl text-[#111111]">NOKSHARA</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="divide-y divide-[#D2CFC5] py-4">
                {NAV_CATEGORIES.map((cat, idx) => (
                  <m.div
                    key={cat.label}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * STAGGER.list, duration: DURATION.ui, ease: EASE_OUT_EXPO }}
                  >
                    <Link
                      href={cat.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between py-4 text-[18px] font-medium text-[#111111]"
                    >
                      <span>{cat.label}</span>
                      <span className="text-[12px] tabular-nums text-[#686865]">{cat.index}</span>
                    </Link>
                  </m.div>
                ))}
                <Link
                  href="/vendors"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between py-4 text-[18px] font-medium text-[#111111]"
                >
                  <span>Ateliers</span>
                  <span className="text-[12px] tabular-nums text-[#686865]">06</span>
                </Link>
              </div>
              <div className="mt-auto space-y-3 pt-6 border-t border-[#D2CFC5]">
                <Link
                  href="/account/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[48px] items-center justify-center border border-[#D2CFC5] text-[15px]"
                >
                  Saved Wardrobe
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[48px] items-center justify-center border border-[#D2CFC5] text-[15px]"
                >
                  Track Order
                </Link>
                <Link
                  href="/vendor/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[48px] items-center justify-center bg-[#1B3B2B] text-[#F5F4F0] text-[15px]"
                >
                  Sell on Nokshara
                </Link>
              </div>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
