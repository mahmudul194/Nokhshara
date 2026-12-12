'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, Layers, ShieldAlert, Users } from 'lucide-react';
import { LogoutButton } from '@/components/layout/LogoutButton';

const NAV = [
  { href: '/admin/dashboard', label: 'Command Center', icon: Activity },
  { href: '/admin/vendors', label: 'Vendors & Payouts', icon: Users },
  { href: '/admin/catalog', label: 'Catalog & CMS', icon: Layers },
  { href: '/admin/operations', label: 'Orders & Gateways', icon: ShieldAlert },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col lg:flex-row">
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-[#E7E5DF] bg-[#141416] text-white p-6">
        <div className="space-y-8">
          <div>
            <Link href="/" className="font-display text-xl font-semibold tracking-tight text-white">
              ROSHER
            </Link>
            <p className="kicker text-[#D6C3A5] mt-1">Super Admin Console</p>
          </div>
          <nav className="space-y-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
                    active
                      ? 'bg-[#FAF9F6] text-[#141416] font-medium'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-white/15 pt-4 space-y-3">
          <Link href="/" className="block text-xs text-white/70 hover:text-white">
            View Storefront
          </Link>
          <LogoutButton className="text-white/80 hover:text-[#D6C3A5]" />
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <div className="flex lg:hidden items-center justify-between border-b border-[#E7E5DF] bg-[#141416] text-white px-4 py-3">
          <span className="font-display text-lg font-semibold">ROSHER ADMIN</span>
          <LogoutButton label="Exit" className="text-white" />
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

        <main className="p-5 sm:p-8 max-w-[1360px]">{children}</main>
      </div>
    </div>
  );
}
