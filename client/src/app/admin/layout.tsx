'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  FolderTree,
  LayoutDashboard,
  LayoutTemplate,
  Menu,
  MessageSquare,
  Package,
  RotateCcw,
  Search,
  Settings,
  ShoppingBag,
  Store,
  Tag,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { LogoutButton } from '@/components/layout/LogoutButton';
import { useAuthStore } from '@/stores/authStore';
import { apiFetch } from '@/lib/api';

interface OverviewBadges {
  counts?: {
    pendingVendors: number;
    pendingProducts: number;
    pendingPayouts: number;
    openReturns: number;
    openTickets: number;
  };
}

interface SearchResults {
  orders: Array<{ id: string; orderNumber: string; grandTotal: string; paymentStatus: string }>;
  products: Array<{ id: string; title: string; status: string; basePrice: string }>;
  vendors: Array<{ id: string; storeName: string; status: string }>;
  users: Array<{ id: string; fullName: string; email: string; role: string }>;
}

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  badgeKey?: keyof NonNullable<OverviewBadges['counts']>;
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: 'Overview',
    items: [{ href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Sales',
    items: [
      { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
      { href: '/admin/returns', label: 'Returns & Refunds', icon: RotateCcw, badgeKey: 'openReturns' },
    ],
  },
  {
    title: 'Catalog',
    items: [
      { href: '/admin/catalog', label: 'Products', icon: Package, badgeKey: 'pendingProducts' },
      { href: '/admin/categories', label: 'Categories & Sizes', icon: FolderTree },
    ],
  },
  {
    title: 'People',
    items: [
      { href: '/admin/vendors', label: 'Sellers', icon: Store, badgeKey: 'pendingVendors' },
      { href: '/admin/users', label: 'Customers & Users', icon: Users },
    ],
  },
  {
    title: 'Finance',
    items: [
      { href: '/admin/payouts', label: 'Payouts & Escrow', icon: Wallet, badgeKey: 'pendingPayouts' },
    ],
  },
  {
    title: 'Marketing',
    items: [
      { href: '/admin/campaigns', label: 'Storefront Editor', icon: LayoutTemplate },
      { href: '/admin/coupons', label: 'Coupons & Discounts', icon: Tag },
    ],
  },
  {
    title: 'System',
    items: [
      { href: '/admin/support', label: 'Support & Reviews', icon: MessageSquare, badgeKey: 'openTickets' },
      { href: '/admin/operations', label: 'Settings & Logs', icon: Settings },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');

  const { data: overview } = useQuery({
    queryKey: ['admin-overview-badge'],
    queryFn: () => apiFetch<OverviewBadges>('/admin/overview'),
    refetchInterval: 45_000,
  });

  const { data: searchResults } = useQuery({
    queryKey: ['admin-global-search', searchQ],
    queryFn: () => apiFetch<SearchResults>(`/admin/search?q=${encodeURIComponent(searchQ)}`),
    enabled: paletteOpen && searchQ.trim().length >= 2,
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const currentItem = ALL_ITEMS.find((i) => pathname.startsWith(i.href)) || ALL_ITEMS[0];
  const counts = overview?.counts;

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
            const badge = item.badgeKey ? (counts?.[item.badgeKey] ?? 0) : 0;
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
                      active ? 'bg-white/20 text-white' : 'bg-[#FFF1F2] text-[#9F1239]'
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
          <Link href="/admin/dashboard" className="flex items-center justify-between">
            <div>
              <p className="text-[17px] font-semibold tracking-[-0.02em] text-[#111111]">
                Nokshara Admin
              </p>
              <p className="text-[12px] text-[#7A7A75]">Store &amp; Seller Workspace</p>
            </div>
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
            href="/"
            className="flex h-9 items-center justify-between rounded-lg px-3 text-[13px] font-medium text-[#3F3F3C] hover:bg-[#F4F4F2]"
          >
            <span>Open Live Store</span>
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
            <span className="text-[14px] text-[#7A7A75] hidden sm:inline">Admin</span>
            <span className="text-[#D2CFC5] hidden sm:inline">/</span>
            <span className="text-[14px] font-semibold text-[#111111] truncate">{currentItem.label}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex h-10 items-center gap-2.5 rounded-lg border border-[#E6E5E0] bg-[#F7F7F5] px-3 text-[13px] text-[#62625E] hover:border-[#C9C7BE] transition-colors cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Quick search...</span>
              <kbd className="hidden md:inline rounded border border-[#D9D8D2] bg-white px-1.5 py-0.5 text-[11px] font-medium text-[#7A7A75]">
                Ctrl K
              </kbd>
            </button>

            <div className="hidden sm:flex items-center gap-2.5 border-l border-[#E6E5E0] pl-3">
              <div className="h-8 w-8 rounded-full bg-[#1B3B2B] text-white text-[13px] font-semibold flex items-center justify-center">
                {(user?.fullName || 'A').charAt(0).toUpperCase()}
              </div>
              <div className="leading-tight hidden md:block">
                <p className="text-[13px] font-medium text-[#111111]">{user?.fullName || 'Admin'}</p>
                <p className="text-[11px] text-[#7A7A75]">Administrator</p>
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
                <span className="text-[16px] font-semibold text-[#111111]">Nokshara Admin</span>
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
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="block py-1.5 text-[14px] text-[#3F3F3C]"
                >
                  Open Live Store
                </Link>
                <LogoutButton className="text-[14px] font-medium text-[#9F1239]" />
              </div>
            </div>
          </div>
        )}

        {/* Ctrl+K Quick Search Palette */}
        {paletteOpen && (
          <div className="fixed inset-0 z-[60] flex items-start justify-center pt-[12vh] px-4">
            <div onClick={() => setPaletteOpen(false)} className="fixed inset-0 bg-[#111111]/35 backdrop-blur-[2px]" />
            <div className="relative z-10 w-full max-w-[580px] rounded-2xl border border-[#E6E5E0] bg-white overflow-hidden shadow-lg">
              <div className="flex items-center gap-3 border-b border-[#E6E5E0] px-4 py-3">
                <Search className="h-4 w-4 text-[#7A7A75]" />
                <input
                  autoFocus
                  type="text"
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Jump to order #, product, seller, or customer..."
                  className="flex-1 bg-transparent text-[15px] text-[#111111] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setPaletteOpen(false)}
                  className="text-[12px] text-[#7A7A75] hover:text-[#111111] cursor-pointer"
                >
                  Esc
                </button>
              </div>
              <div
                data-lenis-prevent
                onWheel={(e) => e.stopPropagation()}
                className="max-h-[380px] overflow-y-auto overscroll-contain p-3 space-y-4"
              >
                {searchQ.trim().length < 2 ? (
                  <div className="space-y-1">
                    <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8E8E88]">
                      Quick Jump
                    </p>
                    {ALL_ITEMS.slice(0, 7).map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => {
                            setPaletteOpen(false);
                            router.push(item.href);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-[#111111] hover:bg-[#F4F4F2] cursor-pointer"
                        >
                          <Icon className="h-4 w-4 text-[#62625E]" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(searchResults?.orders?.length ?? 0) > 0 && (
                      <div>
                        <p className="px-2 pb-1 text-[11px] font-semibold uppercase text-[#8E8E88]">Orders</p>
                        {searchResults?.orders.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => {
                              setPaletteOpen(false);
                              router.push(`/admin/orders?q=${encodeURIComponent(o.orderNumber)}`);
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[14px] hover:bg-[#F4F4F2] cursor-pointer"
                          >
                            <span className="font-medium">#{o.orderNumber}</span>
                            <span className="text-[12px] text-[#62625E] capitalize">{o.paymentStatus}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {(searchResults?.products?.length ?? 0) > 0 && (
                      <div>
                        <p className="px-2 pb-1 text-[11px] font-semibold uppercase text-[#8E8E88]">Products</p>
                        {searchResults?.products.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setPaletteOpen(false);
                              router.push(`/admin/catalog?q=${encodeURIComponent(p.title)}`);
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[14px] hover:bg-[#F4F4F2] cursor-pointer"
                          >
                            <span className="truncate">{p.title}</span>
                            <span className="text-[12px] text-[#62625E] capitalize">{p.status}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {(searchResults?.vendors?.length ?? 0) > 0 && (
                      <div>
                        <p className="px-2 pb-1 text-[11px] font-semibold uppercase text-[#8E8E88]">Sellers</p>
                        {searchResults?.vendors.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              setPaletteOpen(false);
                              router.push(`/admin/vendors?q=${encodeURIComponent(v.storeName)}`);
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[14px] hover:bg-[#F4F4F2] cursor-pointer"
                          >
                            <span>{v.storeName}</span>
                            <span className="text-[12px] text-[#62625E] capitalize">{v.status}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {(searchResults?.users?.length ?? 0) > 0 && (
                      <div>
                        <p className="px-2 pb-1 text-[11px] font-semibold uppercase text-[#8E8E88]">Users</p>
                        {searchResults?.users.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              setPaletteOpen(false);
                              router.push(`/admin/users?q=${encodeURIComponent(u.email)}`);
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[14px] hover:bg-[#F4F4F2] cursor-pointer"
                          >
                            <span>{u.fullName}</span>
                            <span className="text-[12px] text-[#62625E]">{u.email}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults &&
                      searchResults.orders.length === 0 &&
                      searchResults.products.length === 0 &&
                      searchResults.vendors.length === 0 &&
                      searchResults.users.length === 0 && (
                        <p className="px-2 py-6 text-center text-[14px] text-[#62625E]">
                          No matches for &ldquo;{searchQ}&rdquo;.
                        </p>
                      )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <main className="p-4 sm:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
