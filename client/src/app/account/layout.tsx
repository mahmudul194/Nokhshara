'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, LifeBuoy, MapPin, Package, Shield, User } from 'lucide-react';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { LogoutButton } from '@/components/layout/LogoutButton';

const NAV = [
  { href: '/account', label: 'Overview', icon: User },
  { href: '/account/orders', label: 'My Orders', icon: Package },
  { href: '/account/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/account/addresses', label: 'Addresses', icon: MapPin },
  { href: '/account/profile', label: 'Profile & Security', icon: Shield },
  { href: '/account/support', label: 'Support', icon: LifeBuoy },
];

export default function AccountLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-10">
        {/* Mobile Horizontal Tab Fallback */}
        <div className="flex lg:hidden items-center gap-2 overflow-x-auto scrollbar-minimal border-b border-[#D2CFC5] pb-3 mb-6">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 text-xs whitespace-nowrap border ${
                  active ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#D2CFC5] bg-white text-[#4A4A48]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Persistent Left Account Sidebar */}
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-28 border border-[#D2CFC5] bg-white p-6 space-y-6">
              <p className="kicker text-[#1B3B2B]">Customer Account</p>
              <nav className="space-y-1.5">
                {NAV.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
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
              <div className="border-t border-[#D2CFC5] pt-4">
                <LogoutButton className="text-base" />
              </div>
            </div>
          </aside>

          <div className="lg:col-span-9 min-w-0">{children}</div>
        </div>
      </div>
    </StorefrontShell>
  );
}
