'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  LayoutDashboard,
  Megaphone,
  Menu,
  Package,
  Plus,
  RotateCcw,
  Settings,
  ShoppingBag,
  Wallet,
  X,
} from 'lucide-react';
import { LogoutButton } from '@/components/layout/LogoutButton';
import { useAuthStore } from '@/stores/authStore';
import { apiFetch } from '@/lib/api';

interface VendorOverviewBadges {
  kpis?: {
    ordersToFulfill: number;
    lowStockCount: number;
  };
  pendingReturns?: Array<{ id: string }>;
}

interface VendorProfile {
  storeName?: string;
  slug?: string;
  logoUrl?: string | null;
  status?: string;
}

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  badgeKey?: 'ordersToFulfill' | 'pendingReturns' | 'lowStockCount';
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: 'Overview',
    items: [{ href: '/vendor/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Orders',
    items: [
      { href: '/vendor/orders', label: 'Orders & Shipping', icon: ShoppingBag, badgeKey: 'ordersToFulfill' },
      { href: '/vendor/returns', label: 'Returns & Exchanges', icon: RotateCcw, badgeKey: 'pendingReturns' },
    ],
  },
  {
    title: 'Catalog',
    items: [
      { href: '/vendor/products', label: 'Products', icon: Package, badgeKey: 'lowStockCount' },
    ],
  },
  {
    title: 'Finance',
    items: [
      { href: '/vendor/payouts', label: 'Earnings & Payouts', icon: Wallet },
    ],
  },
  {
    title: 'Growth',
    items: [
      { href: '/vendor/marketing', label: 'Coupons & Reviews', icon: Megaphone },
    ],
  },
  {
    title: 'Store',
    items: [
      { href: '/vendor/settings', label: 'Store Settings', icon: Settings },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function VendorLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isRegister = pathname === '/vendor/register';

  const { data: overview } = useQuery({
    queryKey: ['vendor-overview-badge'],
    queryFn: () => apiFetch<VendorOverviewBadges>('/vendor/overview'),
    enabled: !isRegister,
    refetchInterval: 45_000,
  });

  const { data: vendor } = useQuery({
    queryKey: ['vendor-settings-header'],
    queryFn: () => apiFetch<VendorProfile>('/vendor/settings'),
    enabled: !isRegister,
    staleTime: 60_000,
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (isRegister) {
    return <>{children}</>;
  }

  const badgeCounts: Record<NonNullable<NavItem['badgeKey']>, number> = {
    ordersToFulfill: overview?.kpis?.ordersToFulfill ?? 0,
    pendingReturns: overview?.pendingReturns?.length ?? 0,
    lowStockCount: overview?.kpis?.lowStockCount ?? 0,
  };

  const currentItem = ALL_ITEMS.find((i) => pathname.startsWith(i.href)) || ALL_ITEMS[0];
  const storeHref = vendor?.slug ? `/stores/${vendor.slug}` : '/vendors';
  const displayName = vendor?.storeName || user?.fullName || 'Seller Studio';

  const renderNav = (onSelect?: () => void) => (
    <nav className="space-y-4">
      {NAV_GROUPS.map((group) => (
        <div key={group.title} className="space-y-0.5">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8E8E88]">
            {group.title}
          </p>
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            const badge = item.badgeKey ? badgeCounts[item.badgeKey] : 0;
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
                      active
                        ? 'bg-white/20 text-white'
                        : item.badgeKey === 'lowStockCount'
                          ? 'bg-[#FFFBEB] text-[#92400E]'
                          : 'bg-[#FFF1F2] text-[#9F1239]'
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

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111] flex font-sans">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen w-[256px] shrink-0 flex-col border-r border-[#E6E5E0] bg-white">
        <div className="px-5 py-5 border-b border-[#E6E5E0]">
          <Link href="/vendor/dashboard" className="block">
            <p className="text-[17px] font-semibold tracking-[-0.02em] text-[#111111] truncate">
              Nokshara Seller
            </p>
            <p className="text-[12px] text-[#7A7A75] truncate">{displayName}</p>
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
            href={storeHref}
            className="flex h-9 items-center justify-between rounded-lg px-3 text-[13px] font-medium text-[#3F3F3C] hover:bg-[#F4F4F2]"
          >
            <span>View My Store</span>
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
              aria-label="Open menu"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg border border-[#E6E5E0] text-[#111111]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-[14px] text-[#7A7A75] hidden sm:inline">Seller</span>
            <span className="text-[#D2CFC5] hidden sm:inline">/</span>
            <span className="text-[14px] font-semibold text-[#111111] truncate">{currentItem.label}</span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/vendor/products/new"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1B3B2B] px-3 text-[13px] font-medium text-white hover:bg-[#142D20] whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add Product</span>
            </Link>

            <Link
              href={storeHref}
              className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E6E5E0] bg-[#F7F7F5] px-3 text-[13px] font-medium text-[#3F3F3C] hover:border-[#C9C7BE] whitespace-nowrap"
            >
              <span>View Store</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>

            <div className="hidden sm:flex items-center gap-2.5 border-l border-[#E6E5E0] pl-3">
              {vendor?.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={vendor.logoUrl}
                  alt={displayName}
                  className="h-8 w-8 rounded-full object-cover border border-[#E6E5E0]"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-[#1B3B2B] text-white text-[13px] font-semibold flex items-center justify-center">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="leading-tight hidden md:block">
                <p className="text-[13px] font-medium text-[#111111] max-w-[140px] truncate">{displayName}</p>
                <p className="text-[11px] text-[#7A7A75] capitalize">{vendor?.status || 'Seller'}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Slide-Out Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div onClick={() => setMobileOpen(false)} className="fixed inset-0 bg-[#111111]/40" />
            <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white border-r border-[#E6E5E0]">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6E5E0]">
                <div className="min-w-0">
                  <p className="text-[16px] font-semibold text-[#111111]">Nokshara Seller</p>
                  <p className="text-[12px] text-[#7A7A75] truncate">{displayName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="h-9 w-9 shrink-0 flex items-center justify-center rounded-lg border border-[#E6E5E0]"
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
                  href={storeHref}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between py-1.5 text-[14px] text-[#3F3F3C]"
                >
                  <span>View My Store</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <LogoutButton className="text-[14px] font-medium text-[#9F1239]" />
              </div>
            </div>
          </div>
        )}

        <main className="p-4 sm:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
