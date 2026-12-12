'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';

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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* S1: Personalized Greeting + Profile Completion */}
      <div className="border border-[#D2CFC5] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="kicker text-[#1B3B2B]">CLIENT PORTAL</p>
          <h1 className="font-display text-2xl font-semibold text-[#111111] mt-1">
            Welcome, {data?.user?.fullName || 'Member'}
          </h1>
        </div>
        <div className="w-full sm:w-56 space-y-1.5">
          <div className="flex justify-between text-xs text-[#4A4A48]">
            <span>Profile Completion</span>
            <span className="tabular-nums font-medium">{data?.profileCompletionPct ?? 75}%</span>
          </div>
          <div className="h-1.5 w-full bg-[#D2CFC5]">
            <div className="h-full bg-[#111111]" style={{ width: `${data?.profileCompletionPct ?? 75}%` }} />
          </div>
        </div>
      </div>

      {/* S2: 4 Minimal KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: data?.kpis.totalOrders ?? 0 },
          { label: 'Active Shipments', value: data?.kpis.activeShipments ?? 0 },
          { label: 'Saved Wishlist', value: data?.kpis.wishlistCount ?? 0 },
          { label: 'Store Credit', value: `৳${data?.kpis.storeCredit ?? 0}` },
        ].map((kpi) => (
          <div key={kpi.label} className="border border-[#D2CFC5] bg-white p-6 space-y-2">
            <p className="kicker text-[#686865]">{kpi.label}</p>
            <p className="font-display text-3xl font-semibold text-[#111111] tabular-nums">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* S3: Default Address & Recent 5 Orders */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-4 border border-[#D2CFC5] bg-white p-6 space-y-3">
          <div className="flex items-center justify-between">
            <p className="kicker text-[#4A4A48]">Default Address</p>
            <Link href="/account/addresses" className="text-xs underline">Manage</Link>
          </div>
          {data?.defaultAddress ? (
            <div className="text-sm text-[#4A4A48] space-y-1">
              <p className="font-medium text-[#111111]">{data.defaultAddress.recipient} ({data.defaultAddress.label})</p>
              <p>{data.defaultAddress.street}</p>
              <p>{data.defaultAddress.area}, {data.defaultAddress.city}</p>
            </div>
          ) : (
            <p className="text-xs text-[#686865]">No default shipping address saved.</p>
          )}
        </div>

        <div className="md:col-span-8 border border-[#D2CFC5] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="kicker text-[#4A4A48]">Recent Orders</p>
            <Link href="/account/orders" className="text-xs underline">View All</Link>
          </div>
          {data?.recentOrders?.length ? (
            <div className="divide-y divide-[#D2CFC5]">
              {data.recentOrders.map((ord) => (
                <div key={ord.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <Link href={`/account/orders/${ord.id}`} className="font-medium text-[#111111] hover:text-[#1B3B2B]">
                      {ord.orderNumber}
                    </Link>
                    <p className="text-xs text-[#686865]">{new Date(ord.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge tone={ord.paymentStatus === 'paid' ? 'sage' : 'amber'}>{ord.paymentStatus}</Badge>
                    <Price amount={ord.grandTotal} />
                    <Link href={`/account/orders/${ord.id}`} className="text-xs underline">Track</Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#686865]">No orders placed yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
