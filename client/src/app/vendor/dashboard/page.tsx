'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, ArrowRight, Package, Plus, RotateCcw, ShoppingBag } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import { PageHeader, StatCard, StatusPill } from '@/components/admin/AdminUI';

const ChartWrapper = dynamic(
  () => import('@/components/ui/ChartWrapper').then((m) => m.ChartWrapper),
  { ssr: false, loading: () => <div className="h-[260px] rounded-xl border border-[#E6E5E0] bg-white animate-pulse" /> },
);

interface VendorOverview {
  kpis: { grossSales: number; netEarnings: number; ordersToFulfill: number; lowStockCount: number };
  chart: Array<{ label: string; value: number }>;
  topProducts: Array<{
    id: string;
    title: string;
    salesCount: number;
    basePrice: string;
    images?: Array<{ url: string }>;
  }>;
  lowStockVariants: Array<{
    id: string;
    sku: string;
    sizeLabel: string;
    colorName: string;
    stockQty: number;
    product: { title: string; slug: string };
  }>;
  urgentOrders: Array<{
    id: string;
    fulfillmentStatus: string;
    subTotal: string;
    order: { orderNumber: string; createdAt: string };
  }>;
  pendingReturns: Array<{
    id: string;
    requestType: string;
    reason?: string;
    orderItem: { titleSnapshot: string };
    subOrder?: { order?: { orderNumber: string } };
  }>;
}

export default function VendorDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['vendor-overview'],
    queryFn: () => apiFetch<VendorOverview>('/vendor/overview'),
  });

  const urgentOrders = data?.urgentOrders || [];
  const pendingReturns = data?.pendingReturns || [];
  const lowStock = data?.lowStockVariants || [];
  const todoCount = urgentOrders.length + pendingReturns.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Track your daily sales, orders ready to pack, stock alerts, and return requests."
        actions={
          <>
            <Link
              href="/vendor/orders"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D9D8D2] bg-white px-4 text-[14px] font-medium text-[#111111] hover:bg-[#F7F7F5]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>View Orders</span>
            </Link>
            <Link
              href="/vendor/products/new"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1B3B2B] px-4 text-[14px] font-medium text-white hover:bg-[#142D20]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Product</span>
            </Link>
          </>
        }
      />

      {/* 4 Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Sales (Gross)"
          value={<Price amount={data?.kpis.grossSales ?? 0} />}
          subtext="All sub-orders placed"
        />
        <StatCard
          label="Your Earnings (Net)"
          value={<Price amount={data?.kpis.netEarnings ?? 0} />}
          subtext="After platform commission"
          tone="success"
          href="/vendor/payouts"
        />
        <StatCard
          label="Orders to Pack & Ship"
          value={data?.kpis.ordersToFulfill ?? 0}
          subtext="Placed, confirmed, or packing"
          tone={(data?.kpis.ordersToFulfill ?? 0) > 0 ? 'warning' : 'default'}
          href="/vendor/orders"
        />
        <StatCard
          label="Low-Stock Variants"
          value={data?.kpis.lowStockCount ?? 0}
          subtext="5 or fewer units remaining"
          tone={(data?.kpis.lowStockCount ?? 0) > 0 ? 'danger' : 'default'}
          href="/vendor/products"
        />
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-6">
          <ChartWrapper
            title="Revenue Over Time"
            data={data?.chart || []}
            valuePrefix="৳"
          />

          {/* Top-Selling Garments */}
          <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E6E5E0]">
              <div>
                <h2 className="text-[16px] font-semibold text-[#111111]">Top-Selling Products</h2>
                <p className="text-[13px] text-[#62625E]">Your highest-volume garments by units sold.</p>
              </div>
              <Link
                href="/vendor/products"
                className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1B3B2B] hover:underline"
              >
                <span>All products</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[14px]">
                <thead className="bg-[#FAFAF8] text-[12px] font-semibold uppercase tracking-[0.04em] text-[#62625E] border-b border-[#E6E5E0]">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Units Sold</th>
                    <th className="px-5 py-3">Base Price</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEEDE8]">
                  {isLoading ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-[#62625E]">
                        Loading products...
                      </td>
                    </tr>
                  ) : (data?.topProducts || []).length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-8 text-center text-[#62625E]">
                        No sales yet. Add products to start selling.
                      </td>
                    </tr>
                  ) : (
                    (data?.topProducts || []).map((p) => {
                      const thumb = p.images?.[0]?.url;
                      return (
                        <tr key={p.id} className="h-16 hover:bg-[#FAFAF8]">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3 min-w-[200px]">
                              <div className="h-11 w-9 shrink-0 overflow-hidden rounded-md border border-[#E6E5E0] bg-[#F4F3EE] flex items-center justify-center">
                                {thumb ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={thumb} alt={p.title} className="h-full w-full object-cover" />
                                ) : (
                                  <Package className="h-4 w-4 text-[#9A9A94]" />
                                )}
                              </div>
                              <span className="font-medium text-[#111111] truncate">{p.title}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3 tabular-nums font-medium">{p.salesCount}</td>
                          <td className="px-5 py-3 tabular-nums">
                            <Price amount={p.basePrice} />
                          </td>
                          <td className="px-5 py-3 text-right">
                            <Link
                              href={`/vendor/products/${p.id}`}
                              className="text-[13px] font-medium text-[#1B3B2B] hover:underline"
                            >
                              Edit
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Action Queue + Stock Alerts */}
        <div className="xl:col-span-4 space-y-6">
          <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[16px] font-semibold text-[#111111]">Today&apos;s To-Do</h2>
                <p className="text-[13px] text-[#62625E]">
                  {todoCount > 0 ? `${todoCount} items waiting for action.` : 'Everything is caught up.'}
                </p>
              </div>
              {todoCount > 0 && (
                <span className="rounded-full bg-[#FFFBEB] border border-[#FDE68A] px-2.5 py-0.5 text-[12px] font-semibold text-[#92400E] tabular-nums">
                  {todoCount}
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {urgentOrders.map((o) => (
                <Link
                  key={o.id}
                  href="/vendor/orders"
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#EEEDE8] p-3 hover:border-[#C9C7BE] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[#111111] truncate">
                      Order #{o.order.orderNumber}
                    </p>
                    <p className="text-[12px] text-[#62625E] tabular-nums">
                      <Price amount={o.subTotal} />
                    </p>
                  </div>
                  <StatusPill status={o.fulfillmentStatus} />
                </Link>
              ))}

              {pendingReturns.map((r) => (
                <Link
                  key={r.id}
                  href="/vendor/returns"
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#FECDD3] bg-[#FFF1F2]/50 p-3 hover:border-[#FDA4AF] transition-colors"
                >
                  <div className="min-w-0 flex items-start gap-2.5">
                    <RotateCcw className="h-4 w-4 text-[#9F1239] mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[#111111] truncate">
                        {r.orderItem.titleSnapshot}
                      </p>
                      <p className="text-[12px] text-[#9F1239] capitalize">
                        {r.requestType.replace(/_/g, ' ')}
                        {r.subOrder?.order?.orderNumber ? ` · #${r.subOrder.order.orderNumber}` : ''}
                      </p>
                    </div>
                  </div>
                  <StatusPill status="pending" />
                </Link>
              ))}

              {!isLoading && todoCount === 0 && (
                <div className="rounded-lg bg-[#FAFAF8] border border-[#EEEDE8] p-4 text-[14px] text-[#62625E]">
                  No pending orders or return requests right now.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-[#92400E]" />
                <h2 className="text-[16px] font-semibold text-[#111111]">Low Stock Alerts</h2>
              </div>
              <Link href="/vendor/products" className="text-[13px] font-medium text-[#1B3B2B] hover:underline">
                Restock
              </Link>
            </div>
            {lowStock.length === 0 ? (
              <p className="text-[14px] text-[#62625E]">All product variants have healthy stock levels.</p>
            ) : (
              <div className="divide-y divide-[#EEEDE8]">
                {lowStock.slice(0, 6).map((v) => (
                  <div key={v.id} className="flex items-center justify-between gap-3 py-2.5 text-[14px]">
                    <div className="min-w-0">
                      <p className="font-medium text-[#111111] truncate">{v.product.title}</p>
                      <p className="text-[12px] text-[#62625E] truncate">
                        {v.colorName} · Size {v.sizeLabel} · {v.sku}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[12px] font-semibold tabular-nums ${
                        v.stockQty === 0
                          ? 'bg-[#FFF1F2] text-[#9F1239]'
                          : 'bg-[#FFFBEB] text-[#92400E]'
                      }`}
                    >
                      {v.stockQty} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
