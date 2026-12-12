'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { ChartWrapper } from '@/components/ui/ChartWrapper';
import { Price } from '@/components/ui/Price';
import { DataTable } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';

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
    <div className="space-y-8">
      <div className="border-b border-[#E7E5DF] pb-4">
        <p className="kicker text-[#8C6239]">MARKETPLACE GOVERNANCE</p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#141416] mt-1">
          Admin Command Center
        </h1>
      </div>

      {/* S1: Executive KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="border border-[#E7E5DF] bg-white p-5 space-y-1">
          <p className="kicker text-[#71717A]">Total GMV</p>
          <Price amount={data?.kpis.totalGmv ?? 0} className="font-display text-xl font-semibold" />
        </div>
        <div className="border border-[#E7E5DF] bg-white p-5 space-y-1">
          <p className="kicker text-[#166534]">Commission Rev.</p>
          <Price amount={data?.kpis.commissionRevenue ?? 0} className="font-display text-xl font-semibold" />
        </div>
        <div className="border border-[#E7E5DF] bg-white p-5 space-y-1">
          <p className="kicker text-[#71717A]">Active Vendors</p>
          <p className="font-display text-xl font-semibold tabular-nums">{data?.kpis.activeVendors ?? 0}</p>
        </div>
        <div className="border border-[#E7E5DF] bg-white p-5 space-y-1">
          <p className="kicker text-[#71717A]">Active SKUs</p>
          <p className="font-display text-xl font-semibold tabular-nums">{data?.kpis.activeSkus ?? 0}</p>
        </div>
        <div className="border border-[#E7E5DF] bg-white p-5 space-y-1">
          <p className="kicker text-[#9F1239]">Open Disputes</p>
          <p className="font-display text-xl font-semibold tabular-nums">{data?.kpis.openDisputes ?? 0}</p>
        </div>
      </div>

      {/* S2: GMV vs Commission Chart + Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ChartWrapper title="GMV vs. Platform Commission Revenue" data={data?.chart || []} height={230} />
        </div>
        <div className="lg:col-span-5 space-y-3">
          <h2 className="kicker text-[#52525B]">Top Performing Vendors</h2>
          <DataTable headers={['Brand', 'Rating', 'GMV']}>
            {(data?.leaderboard || []).map((v) => (
              <tr key={v.id}>
                <td className="px-4 py-3 font-medium">{v.storeName}</td>
                <td className="px-4 py-3 tabular-nums">{Number(v.ratingAvg || 4.8).toFixed(1)} ★</td>
                <td className="px-4 py-3"><Price amount={v.gmv} /></td>
              </tr>
            ))}
          </DataTable>
        </div>
      </div>

      {/* S3: Action Required Queue */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border border-[#E7E5DF] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="kicker text-[#52525B]">Pending Vendor KYC</p>
            <Link href="/admin/vendors" className="text-xs underline">Review</Link>
          </div>
          {(data?.queues.pendingVendors || []).map((v) => (
            <div key={v.id} className="flex items-center justify-between text-sm border-b border-[#E7E5DF] pb-2">
              <span>{v.storeName}</span>
              <Badge tone="amber">Pending</Badge>
            </div>
          ))}
          {!data?.queues.pendingVendors?.length && <p className="text-xs text-[#71717A]">No pending KYC.</p>}
        </div>

        <div className="border border-[#E7E5DF] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="kicker text-[#52525B]">Product Moderation</p>
            <Link href="/admin/catalog" className="text-xs underline">Moderate</Link>
          </div>
          {(data?.queues.pendingProducts || []).map((p) => (
            <div key={p.id} className="flex items-center justify-between text-sm border-b border-[#E7E5DF] pb-2">
              <span className="truncate">{p.title}</span>
              <span className="text-xs text-[#71717A]">{p.vendor.storeName}</span>
            </div>
          ))}
          {!data?.queues.pendingProducts?.length && <p className="text-xs text-[#71717A]">No flagged products.</p>}
        </div>

        <div className="border border-[#E7E5DF] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="kicker text-[#52525B]">Pending Payouts</p>
            <Link href="/admin/vendors" className="text-xs underline">Settle</Link>
          </div>
          {(data?.queues.pendingPayouts || []).map((po) => (
            <div key={po.id} className="flex items-center justify-between text-sm border-b border-[#E7E5DF] pb-2">
              <span>{po.vendor.storeName}</span>
              <Price amount={po.amount} />
            </div>
          ))}
          {!data?.queues.pendingPayouts?.length && <p className="text-xs text-[#71717A]">No pending payouts.</p>}
        </div>
      </div>
    </div>
  );
}
