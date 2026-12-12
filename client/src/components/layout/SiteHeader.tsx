'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, m } from 'framer-motion';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { LogoutButton } from './LogoutButton';
import { drawerTransition, EDITORIAL_EASE } from '@/lib/motion';

const NAV_CATEGORIES = [
  {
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
    label: 'Kids',
    href: '/collections/kids',
    image: '/images/categories/kids.webp',
    subcats: [
      { label: 'Organic Poplin', href: '/collections/kids' },
      { label: 'Outerwear', href: '/shop?category=kids' },
    ],
  },
  {
    label: 'Footwear',
    href: '/collections/footwear',
    image: '/images/categories/footwear.webp',
    subcats: [
      { label: 'Leather Derbies', href: '/collections/footwear' },
      { label: 'Boots & Loafers', href: '/shop?category=footwear' },
    ],
  },
  {
    label: 'Accessories',
    href: '/collections/accessories',
    image: '/images/categories/accessories.webp',
    subcats: [
      { label: 'Bags & Totes', href: '/collections/accessories' },
      { label: 'Scarves & Belts', href: '/shop?category=accessories' },
    ],
  },
  {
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
      className="sticky top-0 z-40 h-20 border-b border-[#E7E5DF] bg-[#FAF9F6]/95 backdrop-blur-md"
    >
      <div className="container-editorial flex h-full items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-[#141416] -ml-2"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#141416] shrink-0">
            ROSHER
          </Link>
        </div>

        <nav className="hidden lg:flex items-center gap-8">
          {NAV_CATEGORIES.map((cat) => (
            <Link
              key={cat.label}
              href={cat.href}
              onMouseEnter={() => setHoveredCat(cat.label)}
              className={`text-[15px] py-6 transition-colors ${
                hoveredCat === cat.label
                  ? 'text-[#8C6239] font-medium'
                  : cat.label === 'Sale'
                    ? 'text-[#9F1239] font-medium'
                    : 'text-[#141416] hover:text-[#8C6239]'
              }`}
            >
              {cat.label}
            </Link>
          ))}
          <Link href="/vendors" className="text-[15px] text-[#52525B] hover:text-[#141416] transition-colors">
            Brands
          </Link>
        </nav>

        <div className="flex items-center gap-1 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search catalog"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center sm:justify-start gap-2.5 sm:border sm:border-[#E7E5DF] sm:bg-white sm:px-4 text-[15px] text-[#52525B] hover:border-[#141416] transition-colors"
          >
            <Search className="h-5 w-5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <Link
            href="/account/wishlist"
            aria-label="Wishlist"
            className="hidden sm:flex min-h-[44px] min-w-[44px] items-center justify-center text-[#141416] hover:text-[#8C6239] transition-colors"
          >
            <Heart className="h-5 w-5" />
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((o) => !o)}
              aria-label="Account menu"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 px-2 text-[#141416] hover:text-[#8C6239] transition-colors"
            >
              <User className="h-5 w-5" />
              {user && <span className="hidden xl:inline text-[15px] font-medium">{user.fullName.split(' ')[0]}</span>}
            </button>

            {accountOpen && (
              <div
                onMouseLeave={() => setAccountOpen(false)}
                className="absolute right-0 mt-2 w-60 border border-[#E7E5DF] bg-white p-4 shadow-sm space-y-2.5 z-50"
              >
                {user ? (
                  <>
                    <div className="border-b border-[#E7E5DF] pb-2.5">
                      <p className="text-[15px] font-medium text-[#141416] truncate">{user.fullName}</p>
                      <p className="text-[13px] text-[#71717A] uppercase tracking-[0.06em]">{user.role}</p>
                    </div>
                    <Link
                      href={portalHref}
                      onClick={() => setAccountOpen(false)}
                      className="block py-1.5 text-[15px] text-[#141416] hover:text-[#8C6239]"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/account/orders"
                      onClick={() => setAccountOpen(false)}
                      className="block py-1.5 text-[15px] text-[#141416] hover:text-[#8C6239]"
                    >
                      My Orders
                    </Link>
                    <div className="pt-2 border-t border-[#E7E5DF]">
                      <LogoutButton />
                    </div>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setAccountOpen(false)}
                      className="block py-1.5 text-[15px] font-medium text-[#141416] hover:text-[#8C6239]"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setAccountOpen(false)}
                      className="block py-1.5 text-[15px] text-[#52525B] hover:text-[#141416]"
                    >
                      Create Account
                    </Link>
                    <Link
                      href="/vendor/register"
                      onClick={() => setAccountOpen(false)}
                      className="block py-1.5 text-[15px] text-[#8C6239]"
                    >
                      Sell on Rosher
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open shopping bag"
            className="relative flex min-h-[44px] items-center gap-1.5 px-2 text-[#141416] hover:text-[#8C6239] transition-colors"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="text-[15px] font-medium tabular-nums">({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu */}
      <AnimatePresence>
        {activeCategory && (
          <m.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="hidden lg:block border-b border-[#E7E5DF] bg-white"
          >
            <div className="container-editorial grid grid-cols-12 gap-8 py-8">
              <div className="col-span-7 space-y-4">
                <p className="kicker text-[#8C6239]">{activeCategory.label} Collection</p>
                <div className="grid grid-cols-2 gap-4">
                  {activeCategory.subcats.map((sc) => (
                    <Link
                      key={sc.label}
                      href={sc.href}
                      onClick={() => setHoveredCat(null)}
                      className="py-2 text-base text-[#141416] hover:text-[#8C6239] transition-colors"
                    >
                      {sc.label}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="col-span-5">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F4F3EF]">
                  <SafeImage
                    src={activeCategory.image}
                    alt={activeCategory.label}
                    fill
                    sizes="400px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Mobile Slide-Over Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#141416]/40 backdrop-blur-xs"
            />
            <m.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={drawerTransition}
              className="relative z-10 flex h-full w-80 flex-col bg-[#FAF9F6] border-r border-[#E7E5DF] p-6"
            >
              <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-4">
                <span className="font-display text-xl font-semibold">ROSHER</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto py-6 space-y-5">
                {NAV_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.label}
                    href={cat.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-lg font-medium text-[#141416]"
                  >
                    {cat.label}
                  </Link>
                ))}
                <Link
                  href="/vendors"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-lg text-[#52525B]"
                >
                  Partner Brands
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-lg text-[#52525B]"
                >
                  Track Order
                </Link>
              </div>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
