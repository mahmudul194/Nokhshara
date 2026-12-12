'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col lg:flex-row">
      <aside className="hidden lg:flex w-[264px] shrink-0 flex-col justify-between border-r border-[#E7E5DF] bg-white p-6">
        <div className="space-y-8">
          <div>
            <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-[#141416]">
              ROSHER
            </Link>
            <p className="kicker text-[#8C6239] mt-1">Seller Portal</p>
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
                      ? 'bg-[#141416] text-white font-medium'
                      : 'text-[#52525B] hover:bg-[#F4F3EF] hover:text-[#141416]'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-[#E7E5DF] pt-4 space-y-3">
          <Link href="/" className="block text-[15px] text-[#52525B] hover:text-[#141416]">
            View Public Storefront
          </Link>
          <LogoutButton className="text-[15px]" />
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        {/* Mobile top nav */}
        <div className="flex lg:hidden items-center justify-between border-b border-[#E7E5DF] bg-white px-4 py-3">
          <Link href="/" className="font-display text-lg font-semibold">ROSHER SELLER</Link>
          <LogoutButton label="Exit" />
        </div>
        <div className="flex lg:hidden gap-2 overflow-x-auto scrollbar-minimal border-b border-[#E7E5DF] bg-white px-4 py-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-1 text-xs whitespace-nowrap border ${
                pathname.startsWith(item.href)
                  ? 'border-[#141416] bg-[#141416] text-white'
                  : 'border-[#E7E5DF] text-[#52525B]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <main className="p-5 sm:p-8 max-w-[1320px]">{children}</main>
      </div>
    </div>
  );
}
