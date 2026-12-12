'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { LogoutButton } from './LogoutButton';
import { drawerTransition, EDITORIAL_EASE } from '@/lib/motion';

const NAV_CATEGORIES = [
  {
    label: 'Men',
    href: '/collections/men',
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop',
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
    image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&auto=format&fit=crop',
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
    image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&auto=format&fit=crop',
    subcats: [
      { label: 'Organic Poplin', href: '/collections/kids' },
      { label: 'Outerwear', href: '/shop?category=kids' },
    ],
  },
  {
    label: 'Footwear',
    href: '/collections/footwear',
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&auto=format&fit=crop',
    subcats: [
      { label: 'Leather Derbies', href: '/collections/footwear' },
      { label: 'Boots & Loafers', href: '/shop?category=footwear' },
    ],
  },
  {
    label: 'Accessories',
    href: '/collections/accessories',
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&auto=format&fit=crop',
    subcats: [
      { label: 'Bags & Totes', href: '/collections/accessories' },
      { label: 'Scarves & Belts', href: '/shop?category=accessories' },
    ],
  },
  {
    label: 'Sale',
    href: '/shop?minDiscount=10',
    image: 'https://images.unsplash.com/photo-1483985988635-f6777144b041?w=600&auto=format&fit=crop',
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
  const [scrolled, setScrolled] = useState(false);

  const user = useAuthStore((s) => s.user);
  const cartItems = useCartStore((s) => s.items);
  const openCart = useUiStore((s) => s.openCart);
  const openSearch = useUiStore((s) => s.openSearch);

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
      className={`sticky top-0 z-40 border-b border-[#E7E5DF] transition-all duration-200 ${
        scrolled ? 'h-16 bg-[#FAF9F6]/90 backdrop-blur-md' : 'h-[72px] bg-[#FAF9F6]/95 backdrop-blur-xs'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-8">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="lg:hidden p-1.5 text-[#141416]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="font-display text-xl font-semibold tracking-tight text-[#141416]">
            ROSHER
          </Link>
        </div>

        <nav className="hidden lg:flex items-center gap-7">
          {NAV_CATEGORIES.map((cat) => (
            <Link
              key={cat.label}
              href={cat.href}
              onMouseEnter={() => setHoveredCat(cat.label)}
              className={`text-sm transition-colors py-5 ${
                hoveredCat === cat.label
                  ? 'text-[#8C6239] font-medium'
                  : cat.label === 'Sale'
                    ? 'text-[#9F1239]'
                    : 'text-[#141416] hover:text-[#8C6239]'
              }`}
            >
              {cat.label}
            </Link>
          ))}
          <Link href="/vendors" className="text-sm text-[#52525B] hover:text-[#141416] transition-colors">
            Brands
          </Link>
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search catalog"
            className="flex items-center gap-2 border border-[#E7E5DF] bg-white px-3 py-1.5 text-xs text-[#52525B] hover:border-[#141416] transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <Link
            href="/account/wishlist"
            aria-label="Wishlist"
            className="relative p-1.5 text-[#141416] hover:text-[#8C6239] transition-colors"
          >
            <Heart className="h-4 w-4" />
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((o) => !o)}
              aria-label="Account menu"
              className="flex items-center gap-1.5 p-1.5 text-[#141416] hover:text-[#8C6239] transition-colors"
            >
              <User className="h-4 w-4" />
              {user && <span className="hidden xl:inline text-xs font-medium">{user.fullName.split(' ')[0]}</span>}
            </button>

            {accountOpen && (
              <div
                onMouseLeave={() => setAccountOpen(false)}
                className="absolute right-0 mt-2 w-56 border border-[#E7E5DF] bg-white p-3 shadow-xs space-y-2 z-50"
              >
                {user ? (
                  <>
                    <div className="border-b border-[#E7E5DF] pb-2">
                      <p className="text-xs font-medium text-[#141416] truncate">{user.fullName}</p>
                      <p className="text-[11px] text-[#71717A] uppercase tracking-[0.06em]">{user.role}</p>
                    </div>
                    <Link
                      href={portalHref}
                      onClick={() => setAccountOpen(false)}
                      className="block py-1 text-sm text-[#141416] hover:text-[#8C6239]"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/account/orders"
                      onClick={() => setAccountOpen(false)}
                      className="block py-1 text-sm text-[#141416] hover:text-[#8C6239]"
                    >
                      My Orders
                    </Link>
                    <div className="pt-1 border-t border-[#E7E5DF]">
                      <LogoutButton />
                    </div>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setAccountOpen(false)}
                      className="block py-1.5 text-sm font-medium text-[#141416] hover:text-[#8C6239]"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setAccountOpen(false)}
                      className="block py-1.5 text-sm text-[#52525B] hover:text-[#141416]"
                    >
                      Create Account
                    </Link>
                    <Link
                      href="/vendor/register"
                      onClick={() => setAccountOpen(false)}
                      className="block py-1.5 text-sm text-[#8C6239]"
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
            className="relative flex items-center gap-1.5 p-1.5 text-[#141416] hover:text-[#8C6239] transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="text-xs font-medium tabular-nums">({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Desktop Mega Menu */}
      <AnimatePresence>
        {activeCategory && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className="hidden lg:block border-b border-[#E7E5DF] bg-white"
          >
            <div className="mx-auto grid max-w-[1440px] grid-cols-12 gap-8 px-8 py-8">
              <div className="col-span-7 space-y-4">
                <p className="kicker text-[#8C6239]">{activeCategory.label} Collection</p>
                <div className="grid grid-cols-2 gap-3">
                  {activeCategory.subcats.map((sc) => (
                    <Link
                      key={sc.label}
                      href={sc.href}
                      onClick={() => setHoveredCat(null)}
                      className="py-1.5 text-sm text-[#141416] hover:text-[#8C6239] transition-colors"
                    >
                      {sc.label}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="col-span-5">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F4F3EF]">
                  <Image
                    src={activeCategory.image}
                    alt={activeCategory.label}
                    fill
                    sizes="400px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </motion.div>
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
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={drawerTransition}
              className="relative z-10 flex h-full w-80 flex-col bg-[#FAF9F6] border-r border-[#E7E5DF] p-6"
            >
              <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-4">
                <span className="font-display text-lg font-semibold">ROSHER</span>
                <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto py-6 space-y-4">
                {NAV_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.label}
                    href={cat.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-base font-medium text-[#141416]"
                  >
                    {cat.label}
                  </Link>
                ))}
                <Link
                  href="/vendors"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-base text-[#52525B]"
                >
                  Partner Brands
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-base text-[#52525B]"
                >
                  Track Order
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
