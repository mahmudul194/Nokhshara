'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { DataTable } from '@/components/ui/Table';
import { Price } from '@/components/ui/Price';
import { Badge } from '@/components/ui/Badge';

const ChartWrapper = dynamic(
  () => import('@/components/ui/ChartWrapper').then((m) => m.ChartWrapper),
  { ssr: false, loading: () => <div className="h-[240px] skeleton-shimmer border border-[#D2CFC5]" /> },
);

interface VendorOverview {
  kpis: { grossSales: number; netEarnings: number; ordersToFulfill: number; lowStockCount: number };
  chart: Array<{ label: string; value: number }>;
  topProducts: Array<{ id: string; title: string; salesCount: number; basePrice: string }>;
  urgentOrders: Array<{ id: string; fulfillmentStatus: string; subTotal: string; order: { orderNumber: string } }>;
  pendingReturns: Array<{ id: string; requestType: string; orderItem: { titleSnapshot: string } }>;
}

export default function VendorDashboardPage() {
  const [range, setRange] = useState<'7D' | '30D' | '90D' | '1Y'>('30D');
  const { data } = useQuery({
    queryKey: ['vendor-overview', range],
    queryFn: () => apiFetch<VendorOverview>('/vendor/overview'),
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D2CFC5] pb-4">
        <div>
          <p className="kicker text-[#1B3B2B]">SELLER ANALYTICS</p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#111111] mt-1">
            Studio Overview
          </h1>
        </div>
        <div className="flex border border-[#D2CFC5] bg-white">
          {(['7D', '30D', '90D', '1Y'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 text-xs ${range === r ? 'bg-[#111111] text-white' : 'text-[#4A4A48]'}`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* S1: 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-[#D2CFC5] bg-white p-5 space-y-1">
          <p className="kicker text-[#686865]">Gross Sales</p>
          <Price amount={data?.kpis.grossSales ?? 0} className="font-display text-2xl font-semibold" />
        </div>
        <div className="border border-[#D2CFC5] bg-white p-5 space-y-1">
          <p className="kicker text-[#686865]">Net Earnings</p>
          <Price amount={data?.kpis.netEarnings ?? 0} className="font-display text-2xl font-semibold" />
        </div>
        <div className="border border-[#D2CFC5] bg-white p-5 space-y-1">
          <p className="kicker text-[#686865]">Orders to Fulfill</p>
          <p className="font-display text-2xl font-semibold tabular-nums">{data?.kpis.ordersToFulfill ?? 0}</p>
        </div>
        <div className="border border-[#D2CFC5] bg-white p-5 space-y-1">
          <p className="kicker text-[#686865]">Low-Stock SKUs</p>
          <p className="font-display text-2xl font-semibold text-[#8D4E00] tabular-nums">
            {data?.kpis.lowStockCount ?? 0}
          </p>
        </div>
      </div>

      {/* S2: Revenue Chart */}
      <ChartWrapper title={`Revenue Volume (${range})`} data={data?.chart || []} />

      {/* S3 & S4: Top Garments & Urgent Action Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="kicker text-[#4A4A48]">Top-Selling Garments</h2>
          <DataTable headers={['Garment', 'Units Sold', 'Base Price']}>
            {(data?.topProducts || []).map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium text-[#111111]">{p.title}</td>
                <td className="px-4 py-3 tabular-nums">{p.salesCount}</td>
                <td className="px-4 py-3"><Price amount={p.basePrice} /></td>
              </tr>
            ))}
          </DataTable>
        </div>

        <div className="lg:col-span-5 border border-[#D2CFC5] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="kicker text-[#4A4A48]">Urgent Action Queue</h2>
            <Link href="/vendor/orders" className="text-xs underline">Open Fulfillment</Link>
          </div>
          <div className="space-y-3 text-sm">
            {(data?.urgentOrders || []).map((o) => (
              <div key={o.id} className="flex items-center justify-between border-b border-[#D2CFC5] pb-2">
                <span className="font-medium">{o.order.orderNumber}</span>
                <Badge tone="amber">{o.fulfillmentStatus}</Badge>
              </div>
            ))}
            {(data?.pendingReturns || []).map((r) => (
              <div key={r.id} className="flex items-center justify-between border-b border-[#D2CFC5] pb-2">
                <span className="truncate">{r.orderItem.titleSnapshot}</span>
                <Badge tone="crimson">{r.requestType}</Badge>
              </div>
            ))}
            {!(data?.urgentOrders?.length || data?.pendingReturns?.length) && (
              <p className="text-xs text-[#686865]">All orders and return requests are up to date.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
