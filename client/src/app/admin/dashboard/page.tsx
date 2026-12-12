'use client';

import dynamic from 'next/dynamic';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { adminRoute } from '@/lib/admin-path';
import { apiFetch } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import { DataTable } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { CountUp } from '@/components/motion/MotionPrimitives';

const ChartWrapper = dynamic(
  () => import('@/components/ui/ChartWrapper').then((m) => m.ChartWrapper),
  { ssr: false, loading: () => <div className="h-[260px] skeleton-shimmer border border-[#D2CFC5]" /> },
);

interface AdminOverview {
  kpis: {
    totalGmv: number;
    commissionRevenue: number;
    activeVendors: number;
    activeSkus: number;
    openDisputes: number;
  };
  chart: Array<{ label: string; value: number; secondaryValue: number }>;
  leaderboard: Array<{ id: string; storeName: string; slug: string; ratingAvg: string; gmv: number }>;
  queues: {
    pendingVendors: Array<{ id: string; storeName: string; city?: string }>;
    pendingProducts: Array<{ id: string; title: string; vendor: { storeName: string } }>;
    pendingPayouts: Array<{ id: string; amount: string; vendor: { storeName: string } }>;
  };
}

export default function AdminDashboardPage() {
  const { data } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => apiFetch<AdminOverview>('/admin/overview'),
  });

  return (
    <div className="space-y-10">
      <div className="border-b border-[#D2CFC5] pb-5">
        <p className="kicker text-[#1B3B2B]">MARKETPLACE GOVERNANCE</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111111] mt-1">
          Admin Command Center
        </h1>
      </div>

      {/* S1: Executive KPI Strip (28-36px stat numbers) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-2">
          <p className="kicker text-[#686865]">Total GMV</p>
          <Price amount={data?.kpis.totalGmv ?? 0} className="font-display text-3xl font-semibold" />
        </div>
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-2">
          <p className="kicker text-[#1B5E20]">Commission Rev.</p>
          <Price amount={data?.kpis.commissionRevenue ?? 0} className="font-display text-3xl font-semibold" />
        </div>
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-2">
          <p className="kicker text-[#686865]">Active Vendors</p>
          <p className="font-display text-3xl font-semibold tabular-nums">
            <CountUp value={data?.kpis.activeVendors ?? 0} />
          </p>
        </div>
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-2">
          <p className="kicker text-[#686865]">Active SKUs</p>
          <p className="font-display text-3xl font-semibold tabular-nums">
            <CountUp value={data?.kpis.activeSkus ?? 0} />
          </p>
        </div>
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-2">
          <p className="kicker text-[#B71C1C]">Open Disputes</p>
          <p className="font-display text-3xl font-semibold tabular-nums">
            <CountUp value={data?.kpis.openDisputes ?? 0} />
          </p>
        </div>
      </div>

      {/* S2: GMV vs Commission Chart + Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartWrapper title="GMV vs. Platform Commission Revenue" data={data?.chart || []} height={240} />
        </div>
        <div className="lg:col-span-5 space-y-3">
          <h2 className="kicker text-[#4A4A48]">Top Performing Vendors</h2>
          <DataTable headers={['Brand', 'Rating', 'GMV']}>
            {(data?.leaderboard || []).map((v) => (
              <tr key={v.id}>
                <td className="font-medium text-[#111111]">{v.storeName}</td>
                <td className="tabular-nums">{Number(v.ratingAvg || 4.8).toFixed(1)} ★</td>
                <td><Price amount={v.gmv} /></td>
              </tr>
            ))}
          </DataTable>
        </div>
      </div>

      {/* S3: Action Required Queue */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="kicker text-[#4A4A48]">Pending Vendor KYC</p>
            <Link href={adminRoute('vendors')} className="text-sm underline font-medium">Review</Link>
          </div>
          {(data?.queues.pendingVendors || []).map((v) => (
            <div key={v.id} className="flex items-center justify-between text-[15px] border-b border-[#D2CFC5] pb-3">
              <span>{v.storeName}</span>
              <Badge tone="amber">Pending</Badge>
            </div>
          ))}
          {!data?.queues.pendingVendors?.length && <p className="text-sm text-[#686865]">No pending KYC.</p>}
        </div>

        <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="kicker text-[#4A4A48]">Product Moderation</p>
            <Link href={adminRoute('catalog')} className="text-sm underline font-medium">Moderate</Link>
          </div>
          {(data?.queues.pendingProducts || []).map((p) => (
            <div key={p.id} className="flex items-center justify-between text-[15px] border-b border-[#D2CFC5] pb-3 gap-2">
              <span className="truncate">{p.title}</span>
              <span className="text-sm text-[#686865] shrink-0">{p.vendor.storeName}</span>
            </div>
          ))}
          {!data?.queues.pendingProducts?.length && <p className="text-sm text-[#686865]">No flagged products.</p>}
        </div>

        <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="kicker text-[#4A4A48]">Pending Payouts</p>
            <Link href={adminRoute('payouts')} className="text-sm underline font-medium">Settle</Link>
          </div>
          {(data?.queues.pendingPayouts || []).map((po) => (
            <div key={po.id} className="flex items-center justify-between text-[15px] border-b border-[#D2CFC5] pb-3">
              <span>{po.vendor.storeName}</span>
              <Price amount={po.amount} />
            </div>
          ))}
          {!data?.queues.pendingPayouts?.length && <p className="text-sm text-[#686865]">No pending payouts.</p>}
        </div>
      </div>
    </div>
  );
}
