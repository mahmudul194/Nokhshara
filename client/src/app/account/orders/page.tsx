'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { Tabs } from '@/components/ui/Tabs';
import { Price } from '@/components/ui/Price';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface OrderListResponse {
  items: Array<{
    id: string;
    orderNumber: string;
    createdAt: string;
    grandTotal: string;
    paymentStatus: string;
    subOrders: Array<{
      id: string;
      fulfillmentStatus: string;
      vendor: { storeName: string };
      items: Array<{ id: string; titleSnapshot: string; imageSnapshot?: string | null }>;
    }>;
  }>;
  pagination: { page: number; totalPages: number };
}

export default function CustomerOrdersPage() {
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['customer-orders', status, q, page],
    queryFn: () =>
      apiFetch<OrderListResponse>(
        `/customer/orders?status=${status}&q=${encodeURIComponent(q)}&page=${page}`,
      ),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="kicker text-[#1B3B2B]">ORDER HISTORY</p>
          <h1 className="font-display text-2xl font-semibold text-[#111111] mt-1">My Orders</h1>
        </div>
        <input
          type="text"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search Order ID or garment..."
          className="h-10 border border-[#D2CFC5] bg-white px-3.5 text-sm focus:border-[#111111] focus:outline-none"
        />
      </div>

      <Tabs
        activeId={status}
        onChange={(id) => {
          setStatus(id);
          setPage(1);
        }}
        layoutId="customer-orders-tabs"
        tabs={[
          { id: 'all', label: 'All' },
          { id: 'pending_payment', label: 'Pending Payment' },
          { id: 'processing', label: 'Processing' },
          { id: 'shipped', label: 'Shipped' },
          { id: 'delivered', label: 'Delivered' },
          { id: 'cancelled', label: 'Cancelled / Returned' },
        ]}
      />

      {isLoading ? (
        <div className="py-12 text-center text-sm text-[#686865]">Loading orders...</div>
      ) : !data?.items?.length ? (
        <div className="border border-[#D2CFC5] bg-white p-12 text-center space-y-4">
          <p className="text-sm text-[#4A4A48]">No orders found in this view.</p>
          <Link
            href="/shop"
            className="inline-flex h-10 items-center bg-[#111111] px-6 text-sm font-medium text-white"
          >
            Explore New Arrivals
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {data.items.map((ord) => (
            <div key={ord.id} className="border border-[#D2CFC5] bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D2CFC5] pb-3">
                <div>
                  <p className="text-sm font-semibold text-[#111111]">{ord.orderNumber}</p>
                  <p className="text-xs text-[#686865]">
                    {new Date(ord.createdAt).toLocaleDateString()} &bull;{' '}
                    {ord.subOrders.map((s) => s.vendor.storeName).join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge tone={ord.paymentStatus === 'paid' ? 'sage' : 'amber'}>{ord.paymentStatus}</Badge>
                  <Price amount={ord.grandTotal} className="text-base font-semibold" />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[#4A4A48]">
                  {ord.subOrders.flatMap((s) => s.items).map((i) => i.titleSnapshot).join(' / ')}
                </div>
                <Link
                  href={`/account/orders/${ord.id}`}
                  className="inline-flex h-9 items-center border border-[#D2CFC5] px-4 text-xs font-medium text-[#111111] hover:border-[#111111]"
                >
                  View Details &amp; Returns
                </Link>
              </div>
            </div>
          ))}

          {data.pagination.totalPages > 1 && (
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
