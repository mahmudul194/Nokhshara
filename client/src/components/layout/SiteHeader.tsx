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
    label: 'Category',
    href: '/shop',
    image: '/images/lookbook/handloom.webp',
    subcats: [
      { label: 'Footwear', href: '/collections/footwear' },
      { label: 'Accessories', href: '/collections/accessories' },
      { label: 'Outerwear', href: '/collections/outerwear' },
      { label: 'Ethnic & Festive', href: '/collections/ethnic-festive' },
      { label: 'Kids', href: '/collections/kids' },
      { label: 'Flash Deals & Sale', href: '/shop?minDiscount=10' },
      { label: 'Verified Ateliers', href: '/vendors' },
      { label: 'All Products', href: '/shop' },
    ],
  },
  {
    index: '02',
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
    index: '03',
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
];

export function SiteHeader() {
  const pathname = usePathname();
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartBounce, setCartBounce] = useState(false);

  const user = useAuthStore((s) => s.user);
  const cartItems = useCartStore((s) => s.items);
  const openCart = useUiStore((s) => s.openCart);
  const openSearch = useUiStore((s) => s.openSearch);

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const prevCount = useRef(cartCount);

  useEffect(() => {
    if (cartCount > prevCount.current) {
      setCartBounce(true);
      const t = setTimeout(() => setCartBounce(false), 380);
      prevCount.current = cartCount;
      return () => clearTimeout(t);
    }
    prevCount.current = cartCount;
  }, [cartCount]);

  const isHome = pathname === '/';

  const getSolidThreshold = () => {
    if (!isHome) return 24;
    const hero = document.querySelector('[data-hero-section]');
    if (hero) {
      const rect = hero.getBoundingClientRect();
      return Math.max(240, rect.height + window.scrollY + rect.top - 76);
    }
    return Math.max(400, window.innerHeight - 160);
  };

  useEffect(() => {
    setHoveredCat(null);
    setAccountOpen(false);
    setMobileMenuOpen(false);
    const y = window.scrollY;
    const threshold = getSolidThreshold();
    setScrolled(y >= threshold);
  }, [pathname, isHome]);

  useEffect(() => {
    const syncScroll = () => {
      const y = window.scrollY;
      const threshold = getSolidThreshold();
      setScrolled(y >= threshold);
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    window.addEventListener('scrollend', syncScroll, { passive: true });
    window.addEventListener('resize', syncScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncScroll);
      window.removeEventListener('scrollend', syncScroll);
      window.removeEventListener('resize', syncScroll);
    };
  }, [isHome]);

  const overlayHero = isHome && !hoveredCat;

  const activeCategory = NAV_CATEGORIES.find((c) => c.label === hoveredCat);
  const portalHref =
    user?.role === 'admin'
      ? adminRoute('dashboard')
      : user?.role === 'vendor'
        ? '/vendor/dashboard'
        : '/account';

  return (
    <>
    <header
      onMouseLeave={() => setHoveredCat(null)}
      className={`relative transition-colors duration-200 ${
        overlayHero
          ? scrolled
            ? 'border-b border-white/15 bg-[#161A18]/65 backdrop-blur-md text-[#FFFFFF]'
            : 'border-b border-transparent bg-transparent text-[#FFFFFF]'
          : scrolled
            ? 'border-b border-[#D2CFC5] bg-[#F5F4F0]/98 backdrop-blur-md text-[#111111]'
            : 'border-b border-[#D2CFC5] bg-[#F5F4F0]/95 backdrop-blur-md text-[#111111]'
      }`}
    >
      <div className="container-monolith relative flex lg:grid lg:grid-cols-3 h-[72px] items-center justify-between gap-3">
        {/* Left: mobile menu toggle + desktop nav links */}
        <div className="flex items-center lg:justify-self-start h-full min-w-0">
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

          <nav className="hidden lg:flex items-center gap-1 h-full">
            {NAV_CATEGORIES.map((cat) => {
              const active = hoveredCat === cat.label || pathname.startsWith(cat.href.split('?')[0]);
              return (
                <CurtainLink
                  key={cat.label}
                  href={cat.href}
                  label={cat.label}
                  onMouseEnter={() => setHoveredCat(cat.label)}
                  className={`relative flex items-center px-3.5 h-full text-[15px] font-medium transition-colors whitespace-nowrap first:pl-0 ${
                    overlayHero
                      ? 'text-[#FFFFFF]/90 hover:text-[#FFFFFF]'
                      : active
                        ? 'text-[#1B3B2B]'
                        : 'text-[#111111]/85 hover:text-[#1B3B2B]'
                  }`}
                >
                  <span>{cat.label}</span>
                  {active && (
                    <m.span
                      layoutId="header-active-bar"
                      transition={SOFT_SPRING}
                      className={`absolute inset-x-3.5 bottom-0 h-[2px] ${overlayHero ? 'bg-[#FFFFFF]' : 'bg-[#1B3B2B]'}`}
                    />
                  )}
                </CurtainLink>
              );
            })}
          </nav>
        </div>

        {/* Center: NOKSHARA brand mark */}
        <Link
          href="/"
          className={`absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0 lg:justify-self-center font-display text-[26px] sm:text-3xl lg:text-4xl tracking-[-0.03em] leading-none shrink-0 transition-colors ${
            overlayHero ? 'text-[#FFFFFF]' : 'text-[#111111]'
          }`}
        >
          NOKSHARA
        </Link>

        {/* Right: Search, Wishlist, Account, Bag */}
        <div className="flex items-center lg:justify-self-end gap-0.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search catalog"
            className={`flex min-h-[40px] min-w-[40px] sm:min-h-[42px] sm:min-w-[42px] items-center justify-center gap-2 xl:rounded-full xl:px-4 text-[14px] transition-colors cursor-pointer rounded-full ${
              overlayHero
                ? 'xl:border xl:border-white/25 xl:bg-white/10 xl:backdrop-blur-md text-[#FFFFFF] hover:bg-white/20'
                : 'xl:border xl:border-[#D2CFC5] xl:bg-[#EAE8E1]/60 text-[#4A4A48] hover:border-[#1B3B2B] hover:text-[#111111]'
            }`}
          >
            <Search className="h-5 w-5 xl:h-4 xl:w-4" />
            <span className="hidden xl:inline">Search items...</span>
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

          <div className="relative hidden sm:block">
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
            className={`flex min-h-[42px] items-center gap-2 rounded-full px-3.5 sm:px-4 transition-colors cursor-pointer overflow-hidden ${
              overlayHero
                ? 'bg-white/15 backdrop-blur-md border border-white/25 text-[#FFFFFF] hover:bg-white/25'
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
            className="hidden lg:block absolute inset-x-0 top-full border-y border-[#D2CFC5] bg-[#FFFFFF]"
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
    </header>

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
              </div>
              <div className="mt-auto space-y-3 pt-6 border-t border-[#D2CFC5]">
                <Link
                  href={user ? portalHref : '/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[48px] items-center justify-center border border-[#D2CFC5] text-[15px] font-medium"
                >
                  {user ? 'My Account' : 'Sign In / Register'}
                </Link>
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
