'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, MessageSquare, Package, RotateCcw, Store, Wallet } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import { PageHeader, StatCard, StatusPill } from '@/components/admin/AdminUI';

const ChartWrapper = dynamic(
  () => import('@/components/ui/ChartWrapper').then((m) => m.ChartWrapper),
  { ssr: false, loading: () => <div className="h-[260px] rounded-xl bg-[#F0EFEA] animate-pulse" /> },
);

interface OverviewResponse {
  kpis: {
    totalGmv: number;
    commissionRevenue: number;
    todayRevenue?: number;
    orderCount?: number;
    customerCount?: number;
    activeVendors: number;
    activeSkus: number;
    openDisputes: number;
    openReturns?: number;
  };
  counts?: {
    pendingVendors: number;
    pendingProducts: number;
    pendingPayouts: number;
    openReturns: number;
    openTickets: number;
  };
  chart: Array<{ label: string; value: number; secondaryValue: number }>;
  leaderboard: Array<{ id: string; storeName: string; slug: string; ratingAvg: string; gmv: number }>;
  recentOrders?: Array<{
    id: string;
    orderNumber: string;
    grandTotal: string;
    paymentStatus: string;
    createdAt: string;
    user: { fullName: string };
    subOrders: Array<{ id: string; fulfillmentStatus: string; vendor: { storeName: string } }>;
  }>;
}

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => apiFetch<OverviewResponse>('/admin/overview'),
  });

  const c = data?.counts;
  const todoItems = [
    {
      label: 'Seller applications to review',
      count: c?.pendingVendors ?? 0,
      href: '/admin/vendors',
      icon: Store,
    },
    {
      label: 'Products waiting for approval',
      count: c?.pendingProducts ?? 0,
      href: '/admin/catalog?tab=pending',
      icon: Package,
    },
    {
      label: 'Seller payout requests',
      count: c?.pendingPayouts ?? 0,
      href: '/admin/payouts',
      icon: Wallet,
    },
    {
      label: 'Open return & refund requests',
      count: c?.openReturns ?? 0,
      href: '/admin/returns',
      icon: RotateCcw,
    },
    {
      label: 'Customer support tickets',
      count: c?.openTickets ?? 0,
      href: '/admin/support',
      icon: MessageSquare,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Overview of sales, pending approvals, and store activity."
        actions={
          <Link
            href="/admin/campaigns"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D9D8D2] bg-white px-4 text-[14px] font-medium text-[#111111] hover:bg-[#F7F7F5]"
          >
            Edit Storefront
          </Link>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Sales"
          value={isLoading ? '...' : <Price amount={data?.kpis.totalGmv ?? 0} />}
          subtext={`${data?.kpis.orderCount ?? 0} total orders`}
          href="/admin/orders"
        />
        <StatCard
          label="Commission Earned"
          value={isLoading ? '...' : <Price amount={data?.kpis.commissionRevenue ?? 0} />}
          subtext="Platform revenue share"
          tone="success"
        />
        <StatCard
          label="Today's Sales"
          value={isLoading ? '...' : <Price amount={data?.kpis.todayRevenue ?? 0} />}
          subtext="Since midnight"
        />
        <StatCard
          label="Active Sellers"
          value={isLoading ? '...' : (data?.kpis.activeVendors ?? 0)}
          subtext={`${data?.kpis.activeSkus ?? 0} published variants`}
          href="/admin/vendors"
        />
      </div>

      {/* Chart + Needs Your Attention */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[17px] font-semibold text-[#111111]">Sales vs Commission</h2>
              <p className="text-[13px] text-[#62625E]">Daily marketplace order volume</p>
            </div>
          </div>
          {isLoading ? (
            <div className="h-[260px] rounded-lg bg-[#F4F4F2] animate-pulse" />
          ) : (
            <ChartWrapper title="Sales vs Commission" valuePrefix="৳" data={data?.chart ?? []} type="bar" />
          )}
        </div>

        <div className="xl:col-span-4 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4">
          <div>
            <h2 className="text-[17px] font-semibold text-[#111111]">Needs Attention</h2>
            <p className="text-[13px] text-[#62625E]">Tasks waiting for your review</p>
          </div>
          <div className="divide-y divide-[#EFECE5]">
            {todoItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between gap-3 py-3 group hover:text-[#1B3B2B]"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F4F3EE] text-[#52524E] group-hover:bg-[#1B3B2B] group-hover:text-white transition-colors">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-[14px] text-[#111111] truncate">{item.label}</span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[12px] font-semibold tabular-nums ${
                        item.count > 0
                          ? 'bg-[#FFF1F2] text-[#9F1239]'
                          : 'bg-[#F4F4F2] text-[#7A7A75]'
                      }`}
                    >
                      {item.count}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#9A9A94] group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Orders + Top Sellers */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E5E0]">
            <h2 className="text-[17px] font-semibold text-[#111111]">Recent Orders</h2>
            <Link href="/admin/orders" className="text-[13px] font-medium text-[#1B3B2B] hover:underline">
              View all orders
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
                <tr>
                  <th className="px-6 py-3">Order</th>
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-6 py-3">Payment</th>
                  <th className="px-6 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE5]">
                {(data?.recentOrders ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-[#7A7A75]">
                      No orders yet.
                    </td>
                  </tr>
                ) : (
                  (data?.recentOrders ?? []).map((o) => (
                    <tr key={o.id} className="hover:bg-[#FAFAF8]">
                      <td className="px-6 py-3.5 font-medium text-[#111111]">
                        <Link href={`/admin/orders?q=${encodeURIComponent(o.orderNumber)}`} className="hover:underline">
                          #{o.orderNumber}
                        </Link>
                      </td>
                      <td className="px-6 py-3.5 text-[#52524E]">{o.user?.fullName}</td>
                      <td className="px-6 py-3.5">
                        <StatusPill status={o.paymentStatus} />
                      </td>
                      <td className="px-6 py-3.5 text-right font-medium tabular-nums">
                        <Price amount={o.grandTotal} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-4 rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E5E0]">
            <h2 className="text-[17px] font-semibold text-[#111111]">Top Sellers</h2>
            <Link href="/admin/vendors" className="text-[13px] font-medium text-[#1B3B2B] hover:underline">
              Manage
            </Link>
          </div>
          <div className="divide-y divide-[#EFECE5]">
            {(data?.leaderboard ?? []).map((v) => (
              <div key={v.id} className="flex items-center justify-between px-6 py-3.5">
                <div>
                  <p className="text-[14px] font-medium text-[#111111]">{v.storeName}</p>
                  <p className="text-[12px] text-[#7A7A75]">Rating {Number(v.ratingAvg).toFixed(1)}</p>
                </div>
                <Price amount={v.gmv} className="text-[14px] font-semibold tabular-nums text-[#111111]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
