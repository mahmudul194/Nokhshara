'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { m } from 'framer-motion';
import { DURATION } from '@/lib/motion';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  Bell,
  Image as ImageIcon,
  Layers,
  Menu,
  Search,
  ShieldAlert,
  Store,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { LogoutButton } from '@/components/layout/LogoutButton';
import { useAuthStore } from '@/stores/authStore';
import { apiFetch } from '@/lib/api';
import { adminRoute } from '@/lib/admin-path';

const NAV = [
  { href: adminRoute('dashboard'), label: 'Command Center', icon: Activity },
  { href: adminRoute('users'), label: 'User Directory', icon: UserCheck },
  { href: adminRoute('vendors'), label: 'Vendors & KYC', icon: Store },
  { href: adminRoute('payouts'), label: 'Vendor Payouts', icon: Wallet },
  { href: adminRoute('catalog'), label: 'Catalog & Attributes', icon: Layers },
  { href: adminRoute('campaigns'), label: 'CMS & Campaigns', icon: ImageIcon },
  { href: adminRoute('operations'), label: 'Orders & Gateways', icon: ShieldAlert },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');

  const { data: overview } = useQuery({
    queryKey: ['admin-overview-badge'],
    queryFn: () =>
      apiFetch<{
        queues: { pendingVendors: unknown[]; pendingProducts: unknown[]; pendingPayouts: unknown[] };
      }>('/admin/overview'),
  });

  const pendingTotal =
    (overview?.queues?.pendingVendors?.length ?? 0) +
    (overview?.queues?.pendingProducts?.length ?? 0) +
    (overview?.queues?.pendingPayouts?.length ?? 0);

  const currentNav = NAV.find((n) => pathname.startsWith(n.href)) || NAV[0];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQ.trim()) return;
    router.push(`${adminRoute('operations')}?orderQ=${encodeURIComponent(searchQ.trim())}`);
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] flex flex-col lg:flex-row">
      {/* Desktop Persistent Sidebar (260px, 16px labels, 20px icons) */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto w-[264px] shrink-0 flex-col justify-between border-r border-[#2A302C] bg-[#161A18] text-white p-6">
        <div className="space-y-8">
          <div>
            <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-white">
              NOKSHARA
            </Link>
            <p className="text-[13px] uppercase tracking-[0.08em] text-[#EAE8E1] mt-1">
              Super Admin Console
            </p>
          </div>
          <nav className="space-y-1.5">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-[48px] items-center gap-3.5 px-4 text-base transition-colors ${
                    active
                      ? 'bg-[#1B3B2B] text-[#F5F4F0] font-medium'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/15 pt-5 space-y-3">
          <Link href="/" className="block text-[15px] text-white/75 hover:text-white">
            View Storefront
          </Link>
          <LogoutButton className="text-white/85 hover:text-[#EAE8E1] text-[15px]" />
        </div>
      </aside>

      {/* Main Application Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Application Bar */}
        <header className="sticky top-0 z-30 h-20 border-b border-[#D2CFC5] bg-white px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center border border-[#D2CFC5]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-sm text-[#686865] truncate">
              <span className="hidden sm:inline">Admin</span>
              <span className="hidden sm:inline mx-2">/</span>
              <span className="font-medium text-[#111111]">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <form onSubmit={handleQuickSearch} className="hidden md:flex items-center relative">
              <Search className="h-4 w-4 text-[#686865] absolute left-3" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search order #..."
                className="h-11 w-56 border border-[#D2CFC5] bg-[#F5F4F0] pl-9 pr-3 text-[15px] focus:border-[#111111] focus:outline-none"
              />
            </form>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Pending actions"
                className="relative flex h-11 w-11 items-center justify-center border border-[#D2CFC5] hover:border-[#1B3B2B] cursor-pointer"
              >
                <Bell className="h-5 w-5 text-[#111111]" />
                {pendingTotal > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center bg-[#C84B31] px-1 text-[11px] font-semibold text-white tabular-nums">
                    {pendingTotal}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  onMouseLeave={() => setNotifOpen(false)}
                  className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] border border-[#D2CFC5] bg-white p-4 space-y-3 z-50"
                >
                  <p className="kicker text-[#1B3B2B]">Action Required ({pendingTotal})</p>
                  <div className="divide-y divide-[#D2CFC5] text-[14px]">
                    <Link
                      href={adminRoute('vendors')}
                      onClick={() => setNotifOpen(false)}
                      className="flex justify-between py-2.5 hover:text-[#1B3B2B]"
                    >
                      <span>Pending Vendor KYC</span>
                      <span className="font-semibold tabular-nums">{overview?.queues?.pendingVendors?.length ?? 0}</span>
                    </Link>
                    <Link
                      href={adminRoute('catalog')}
                      onClick={() => setNotifOpen(false)}
                      className="flex justify-between py-2.5 hover:text-[#1B3B2B]"
                    >
                      <span>Product Moderation</span>
                      <span className="font-semibold tabular-nums">{overview?.queues?.pendingProducts?.length ?? 0}</span>
                    </Link>
                    <Link
                      href={adminRoute('payouts')}
                      onClick={() => setNotifOpen(false)}
                      className="flex justify-between py-2.5 hover:text-[#1B3B2B]"
                    >
                      <span>Pending Payouts</span>
                      <span className="font-semibold tabular-nums">{overview?.queues?.pendingPayouts?.length ?? 0}</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-3 border-l border-[#D2CFC5] pl-4">
              <div className="text-right">
                <p className="text-sm font-medium text-[#111111]">{user?.fullName || 'Admin'}</p>
                <p className="text-xs uppercase tracking-[0.06em] text-[#1B3B2B]">Super Admin</p>
              </div>
              <LogoutButton label="" />
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div onClick={() => setMobileOpen(false)} className="fixed inset-0 bg-[#111111]/40" />
            <div className="relative z-10 w-72 bg-[#111111] text-white p-6 flex flex-col justify-between">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xl font-semibold">NOKSHARA ADMIN</span>
                  <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="space-y-2">
                  {NAV.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-[44px] items-center gap-3 px-3 text-base text-white/85"
                      >
                        <Icon className="h-5 w-5" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>
              <LogoutButton className="text-white" />
            </div>
          </div>
        )}

        <main className="p-6 sm:p-10 max-w-[1440px] w-full">
          <m.div
            key={pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: DURATION.micro }}
          >
            {children}
          </m.div>
        </main>
      </div>
    </div>
  );
}
