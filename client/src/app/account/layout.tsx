'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  Heart,
  Home,
  LifeBuoy,
  MapPin,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  X,
} from 'lucide-react';
import { LogoutButton } from '@/components/layout/LogoutButton';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { apiFetch } from '@/lib/api';

interface OverviewBadges {
  user?: { fullName: string; email: string } | null;
  kpis?: {
    totalOrders: number;
    activeShipments: number;
    wishlistCount: number;
    storeCredit: number;
  };
}

interface NavItem {
  href: string;
  label: string;
  icon: typeof Home;
  badgeKey?: 'activeShipments' | 'wishlistCount';
  exact?: boolean;
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: 'Account',
    items: [{ href: '/account', label: 'Overview', icon: Home, exact: true }],
  },
  {
    title: 'Shopping',
    items: [
      { href: '/account/orders', label: 'Orders', icon: Package, badgeKey: 'activeShipments' },
      { href: '/account/wishlist', label: 'Saved Items', icon: Heart, badgeKey: 'wishlistCount' },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { href: '/account/addresses', label: 'Addresses', icon: MapPin },
      { href: '/account/profile', label: 'Profile & Security', icon: Settings },
    ],
  },
  {
    title: 'Help',
    items: [{ href: '/account/support', label: 'Support', icon: LifeBuoy }],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function AccountLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const cartItems = useCartStore((s) => s.items);
  const openCart = useUiStore((s) => s.openCart);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: overview } = useQuery({
    queryKey: ['customer-overview'],
    queryFn: () => apiFetch<OverviewBadges>('/customer/overview'),
    refetchInterval: 60_000,
  });

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const currentItem =
    ALL_ITEMS.find((i) => (i.exact ? pathname === i.href : pathname.startsWith(i.href))) ||
    ALL_ITEMS[0];

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  const renderNav = (onSelect?: () => void) => (
    <nav className="space-y-4">
      {NAV_GROUPS.map((group) => (
        <div key={group.title} className="space-y-0.5">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8E8E88]">
            {group.title}
          </p>
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            const badge = item.badgeKey ? (overview?.kpis?.[item.badgeKey] ?? 0) : 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onSelect}
                className={`flex h-9 items-center justify-between gap-2.5 rounded-lg px-3 text-[14px] transition-colors ${
                  active
                    ? 'bg-[#1B3B2B] text-white font-medium'
                    : 'text-[#3F3F3C] hover:bg-[#EFECE5] hover:text-[#111111]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums leading-none ${
                      active ? 'bg-white/20 text-white' : 'bg-[#F0EFEA] text-[#3F3F3C]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  const displayName = user?.fullName || overview?.user?.fullName || 'Member';

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111] flex font-sans">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen w-[256px] shrink-0 flex-col border-r border-[#E6E5E0] bg-white">
        <div className="px-5 py-5 border-b border-[#E6E5E0]">
          <Link href="/" className="block">
            <p className="text-[17px] font-semibold tracking-[-0.02em] text-[#111111]">
              Nokshara
            </p>
            <p className="text-[12px] text-[#7A7A75]">My Account</p>
          </Link>
        </div>

        <div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-4"
        >
          {renderNav()}
        </div>

        <div className="border-t border-[#E6E5E0] p-4 space-y-2">
          <Link
            href="/shop"
            className="flex h-9 items-center justify-between rounded-lg px-3 text-[13px] font-medium text-[#3F3F3C] hover:bg-[#F4F4F2]"
          >
            <span>Browse Store</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <div className="px-3 pt-1">
            <LogoutButton className="text-[13px] font-medium text-[#9F1239] hover:text-[#881337]" />
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-[#E6E5E0] bg-white/95 backdrop-blur-sm px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open account menu"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg border border-[#E6E5E0] text-[#111111]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-[14px] text-[#7A7A75] hidden sm:inline">My Account</span>
            <span className="text-[#D2CFC5] hidden sm:inline">/</span>
            <span className="text-[14px] font-semibold text-[#111111] truncate">{currentItem.label}</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/shop"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E6E5E0] bg-[#F7F7F5] px-3 text-[13px] font-medium text-[#3F3F3C] hover:border-[#C9C7BE]"
            >
              <span>Shop</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open shopping bag"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1B3B2B] px-3 text-[13px] font-medium text-white hover:bg-[#142D20] cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span className="tabular-nums">({cartCount})</span>
            </button>

            <div className="hidden sm:flex items-center gap-2.5 border-l border-[#E6E5E0] pl-3">
              <div className="h-8 w-8 rounded-full bg-[#EFECE5] text-[#111111] text-[13px] font-semibold flex items-center justify-center">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div className="leading-tight hidden md:block">
                <p className="text-[13px] font-medium text-[#111111] max-w-[140px] truncate">{displayName}</p>
                <p className="text-[11px] text-[#7A7A75]">Member</p>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div onClick={() => setMobileOpen(false)} className="fixed inset-0 bg-[#111111]/40" />
            <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white border-r border-[#E6E5E0]">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6E5E0]">
                <span className="text-[16px] font-semibold text-[#111111]">My Account</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="h-9 w-9 flex items-center justify-center rounded-lg border border-[#E6E5E0]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div
                data-lenis-prevent
                onWheel={(e) => e.stopPropagation()}
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-4"
              >
                {renderNav(() => setMobileOpen(false))}
              </div>
              <div className="border-t border-[#E6E5E0] p-4 space-y-2">
                <Link
                  href="/shop"
                  onClick={() => setMobileOpen(false)}
                  className="block py-1.5 text-[14px] text-[#3F3F3C]"
                >
                  Browse Store
                </Link>
                <LogoutButton className="text-[14px] font-medium text-[#9F1239]" />
              </div>
            </div>
          </div>
        )}

        <main className="p-4 sm:p-8 max-w-[1280px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
