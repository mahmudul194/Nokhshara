'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { m } from 'framer-motion';
import { DURATION } from '@/lib/motion';
import { BarChart3, Boxes, CreditCard, Megaphone, PackageCheck, Settings } from 'lucide-react';
import { LogoutButton } from '@/components/layout/LogoutButton';

const NAV = [
  { href: '/vendor/dashboard', label: 'Analytics', icon: BarChart3 },
  { href: '/vendor/products', label: 'Catalog', icon: Boxes },
  { href: '/vendor/orders', label: 'Orders & Labels', icon: PackageCheck },
  { href: '/vendor/payouts', label: 'Earnings & Payouts', icon: CreditCard },
  { href: '/vendor/marketing', label: 'Marketing & Reviews', icon: Megaphone },
  { href: '/vendor/settings', label: 'Store Settings', icon: Settings },
];

export default function VendorLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname === '/vendor/register') {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[#F5F4F0] flex flex-col lg:flex-row">
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto w-[264px] shrink-0 flex-col justify-between border-r border-[#D2CFC5] bg-white p-6">
        <div className="space-y-8">
          <div>
            <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-[#111111]">
              NOKSHARA
            </Link>
            <p className="kicker text-[#1B3B2B] mt-1">Seller Portal</p>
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
                      ? 'bg-[#111111] text-white font-medium'
                      : 'text-[#4A4A48] hover:bg-[#EAE8E1] hover:text-[#111111]'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[#D2CFC5] pt-4 space-y-3">
          <Link href="/" className="block text-[15px] text-[#4A4A48] hover:text-[#111111]">
            View Public Storefront
          </Link>
          <LogoutButton className="text-[15px]" />
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        {/* Mobile top nav */}
        <div className="flex lg:hidden items-center justify-between border-b border-[#D2CFC5] bg-white px-4 py-3">
          <Link href="/" className="font-display text-lg font-semibold">NOKSHARA SELLER</Link>
          <LogoutButton label="Exit" />
        </div>
        <div className="flex lg:hidden gap-2 overflow-x-auto scrollbar-minimal border-b border-[#D2CFC5] bg-white px-4 py-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`min-h-[44px] flex items-center px-3.5 text-[13px] whitespace-nowrap border ${
                pathname.startsWith(item.href)
                  ? 'border-[#111111] bg-[#111111] text-white'
                  : 'border-[#D2CFC5] text-[#4A4A48]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <main className="p-4 sm:p-8 max-w-[1320px]">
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
