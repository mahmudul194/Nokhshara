'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Heart, LifeBuoy, MapPin, Package } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import { PageHeader, StatCard, StatusPill } from '@/components/admin/AdminUI';

interface OverviewResponse {
  user: { fullName: string; email: string } | null;
  profileCompletionPct: number;
  kpis: { totalOrders: number; activeShipments: number; wishlistCount: number; storeCredit: number };
  defaultAddress: { label: string; recipient: string; street: string; area: string; city: string } | null;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    createdAt: string;
    grandTotal: string;
    paymentStatus: string;
  }>;
}

export default function AccountOverviewPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['customer-overview'],
    queryFn: () => apiFetch<OverviewResponse>('/customer/overview'),
  });

  const firstName = data?.user?.fullName?.split(' ')[0] || 'there';

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Hello, ${firstName}`}
        description="Track your active orders, manage saved items, and keep your delivery details up to date."
        actions={
          <Link
            href="/shop"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1B3B2B] px-4 text-[14px] font-medium text-white hover:bg-[#142D20]"
          >
            Continue Shopping
          </Link>
        }
      />

      {/* Quick Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Orders"
          value={isLoading ? '...' : (data?.kpis.totalOrders ?? 0)}
          subtext="All-time purchases"
          href="/account/orders"
        />
        <StatCard
          label="Active Shipments"
          value={isLoading ? '...' : (data?.kpis.activeShipments ?? 0)}
          subtext="Currently in transit"
          tone={(data?.kpis.activeShipments ?? 0) > 0 ? 'warning' : 'default'}
          href="/account/orders"
        />
        <StatCard
          label="Saved Items"
          value={isLoading ? '...' : (data?.kpis.wishlistCount ?? 0)}
          subtext="In your wishlist"
          href="/account/wishlist"
        />
        <StatCard
          label="Store Credit"
          value={isLoading ? '...' : <Price amount={data?.kpis.storeCredit ?? 0} />}
          subtext="Available at checkout"
          tone="success"
        />
      </div>

      {/* Recent Orders + Side Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E5E0]">
            <div>
              <h2 className="text-[17px] font-semibold text-[#111111]">Recent Orders</h2>
              <p className="text-[13px] text-[#62625E]">Your latest purchases and payment status</p>
            </div>
            <Link href="/account/orders" className="text-[13px] font-medium text-[#1B3B2B] hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
                <tr>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Payment</th>
                  <th className="px-6 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE5]">
                {isLoading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-[#7A7A75]">
                      Loading orders...
                    </td>
                  </tr>
                ) : (data?.recentOrders ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-[#7A7A75]">
                      You have not placed any orders yet.
                    </td>
                  </tr>
                ) : (
                  (data?.recentOrders ?? []).map((ord) => (
                    <tr key={ord.id} className="hover:bg-[#FAFAF8]">
                      <td className="px-6 py-4 font-semibold text-[#111111]">
                        <Link href={`/account/orders/${ord.id}`} className="hover:underline">
                          #{ord.orderNumber}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-[#62625E]">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <StatusPill status={ord.paymentStatus} />
                      </td>
                      <td className="px-6 py-4 text-right font-semibold tabular-nums">
                        <Price amount={ord.grandTotal} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-4 space-y-5">
          {/* Default Address */}
          <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#111111]">Default Shipping Address</h2>
              <Link href="/account/addresses" className="text-[13px] font-medium text-[#1B3B2B] hover:underline">
                Manage
              </Link>
            </div>
            {data?.defaultAddress ? (
              <div className="text-[14px] text-[#52524E] space-y-0.5 leading-relaxed">
                <p className="font-medium text-[#111111]">
                  {data.defaultAddress.recipient} ({data.defaultAddress.label})
                </p>
                <p>{data.defaultAddress.street}</p>
                <p>
                  {data.defaultAddress.area}, {data.defaultAddress.city}
                </p>
              </div>
            ) : (
              <p className="text-[14px] text-[#7A7A75]">No default shipping address saved yet.</p>
            )}
          </div>

          {/* Profile Completion */}
          <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[14px] font-medium text-[#111111]">Profile Setup</p>
              <span className="text-[13px] font-semibold tabular-nums text-[#1B3B2B]">
                {data?.profileCompletionPct ?? 0}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#ECEBE6] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1B3B2B] transition-all"
                style={{ width: `${data?.profileCompletionPct ?? 0}%` }}
              />
            </div>
            <div className="pt-2 divide-y divide-[#EFECE5] text-[13px]">
              {[
                { label: 'Track an order', href: '/account/orders', icon: Package },
                { label: 'View saved items', href: '/account/wishlist', icon: Heart },
                { label: 'Update delivery addresses', href: '/account/addresses', icon: MapPin },
                { label: 'Contact support', href: '/account/support', icon: LifeBuoy },
              ].map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center justify-between py-2.5 text-[#3F3F3C] hover:text-[#111111]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#7A7A75]" />
                      <span>{link.label}</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#9A9A94]" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
