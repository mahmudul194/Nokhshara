'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { LogoutButton } from './LogoutButton';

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
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const user = useAuthStore((s) => s.user);
  const cartItems = useCartStore((s) => s.items);
  const openCart = useUiStore((s) => s.openCart);
  const openSearch = useUiStore((s) => s.openSearch);

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const activeCategory = NAV_CATEGORIES.find((c) => c.label === hoveredCat);

  const portalHref =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'vendor'
        ? '/vendor/dashboard'
        : '/account';

  return (
    <header
      onMouseLeave={() => setHoveredCat(null)}
      className="sticky top-0 z-40 border-b border-[#D2CFC5] bg-[#F5F4F0]/95 backdrop-blur-md"
    >
      <div className="container-monolith flex h-[76px] items-center justify-between gap-4">
        {/* Left: Index Menu Trigger + Oversized Serif Wordmark */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open archive menu"
            className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center text-[#111111] hover:text-[#1B3B2B]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link
            href="/"
            className="font-display text-3xl sm:text-4xl tracking-[-0.03em] text-[#111111] leading-none shrink-0"
          >
            ROSHER
          </Link>
        </div>

        {/* Center: Architectural Hairline-Divided Navigation */}
        <nav className="hidden lg:flex items-center divide-x divide-[#D2CFC5] border-x border-[#D2CFC5] h-full">
          {NAV_CATEGORIES.map((cat) => {
            const active = hoveredCat === cat.label;
            return (
              <Link
                key={cat.label}
                href={cat.href}
                onMouseEnter={() => setHoveredCat(cat.label)}
                className={`relative flex items-center gap-2 px-5 h-full text-[15px] font-medium transition-colors ${
                  cat.label === 'Sale'
                    ? 'text-[#C84B31]'
                    : active
                      ? 'text-[#1B3B2B] bg-[#EAE8E1]/60'
                      : 'text-[#111111] hover:text-[#1B3B2B]'
                }`}
              >
                <span className="text-[11px] tabular-nums text-[#686865]">{cat.index}</span>
                <span>{cat.label}</span>
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C84B31]" />
                )}
              </Link>
            );
          })}
          <Link
            href="/vendors"
            onMouseEnter={() => setHoveredCat(null)}
            className="flex items-center gap-2 px-5 h-full text-[15px] font-medium text-[#4A4A48] hover:text-[#1B3B2B] transition-colors"
          >
            <span className="text-[11px] tabular-nums text-[#686865]">06</span>
            <span>Ateliers</span>
          </Link>
        </nav>

        {/* Right: Search, Wishlist, Account, Bag */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search catalog"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 sm:border sm:border-[#D2CFC5] sm:bg-[#FFFFFF] sm:px-4 text-[15px] text-[#4A4A48] hover:border-[#1B3B2B] hover:text-[#111111] transition-colors cursor-pointer"
          >
            <Search className="h-5 w-5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <Link
            href="/account/wishlist"
            aria-label="Wishlist"
            className="hidden sm:flex min-h-[44px] min-w-[44px] items-center justify-center text-[#111111] hover:text-[#1B3B2B] transition-colors"
          >
            <Heart className="h-5 w-5" />
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((o) => !o)}
              aria-label="Account menu"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 px-1.5 text-[#111111] hover:text-[#1B3B2B] transition-colors cursor-pointer"
            >
              <User className="h-5 w-5" />
              {user && (
                <span className="hidden xl:inline text-[15px] font-medium">
                  {user.fullName.split(' ')[0]}
                </span>
              )}
            </button>

            {accountOpen && (
              <div
                onMouseLeave={() => setAccountOpen(false)}
                className="absolute right-0 mt-2 w-64 border border-[#D2CFC5] bg-[#FFFFFF] p-5 space-y-3 z-50"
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
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open bag"
            className="flex min-h-[44px] items-center gap-2 bg-[#1B3B2B] px-3 sm:px-4 text-[#F5F4F0] hover:bg-[#132B1F] transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="text-[14px] font-medium tabular-nums">({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Desktop Mega-Menu */}
      <AnimatePresence>
        {activeCategory && (
          <m.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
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
                {activeCategory.subcats.map((sub) => (
                  <Link
                    key={sub.label}
                    href={sub.href}
                    onClick={() => setHoveredCat(null)}
                    className="border-b border-[#D2CFC5] py-3 text-[16px] text-[#111111] hover:text-[#C84B31] hover:border-[#C84B31] transition-colors"
                  >
                    {sub.label}
                  </Link>
                ))}
              </div>
              <div className="col-span-4 relative aspect-[4/3] overflow-hidden bg-[#EAE8E1]">
                <SafeImage
                  src={activeCategory.image}
                  alt={activeCategory.label}
                  fill
                  sizes="400px"
                  className="object-cover"
                />
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#161A18]/50"
            />
            <m.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22 }}
              className="relative z-10 flex h-full w-full max-w-[340px] flex-col bg-[#F5F4F0] p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#D2CFC5] pb-4">
                <span className="font-display text-2xl text-[#111111]">ROSHER</span>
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
                {NAV_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.label}
                    href={cat.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between py-4 text-[18px] font-medium text-[#111111]"
                  >
                    <span>{cat.label}</span>
                    <span className="text-[12px] tabular-nums text-[#686865]">{cat.index}</span>
                  </Link>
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
                  Sell on Rosher
                </Link>
              </div>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
