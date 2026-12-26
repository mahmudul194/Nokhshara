'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Search } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import { AdminButton, PageHeader, StatusPill, TabBar } from '@/components/admin/AdminUI';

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

  const orders = data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Track deliveries, download invoices, or start a return or size exchange."
      />

      <TabBar
        active={status}
        onChange={(id) => {
          setStatus(id);
          setPage(1);
        }}
        tabs={[
          { id: 'all', label: 'All Orders' },
          { id: 'pending_payment', label: 'Unpaid' },
          { id: 'processing', label: 'Preparing' },
          { id: 'shipped', label: 'Shipped' },
          { id: 'delivered', label: 'Delivered' },
          { id: 'cancelled', label: 'Cancelled / Returned' },
        ]}
      />

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-[#7A7A75] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search order # or product name..."
          className="w-full h-10 rounded-lg border border-[#D9D8D2] bg-white pl-9 pr-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
        />
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-10 text-center text-[14px] text-[#7A7A75]">
          Loading your orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-12 text-center space-y-4">
          <p className="text-[15px] text-[#52524E]">No orders found in this view.</p>
          <Link
            href="/shop"
            className="inline-flex h-10 items-center rounded-lg bg-[#1B3B2B] px-5 text-[14px] font-medium text-white hover:bg-[#142D20]"
          >
            Explore New Arrivals
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => {
            const thumbs = ord.subOrders.flatMap((s) => s.items).slice(0, 4);
            return (
              <div
                key={ord.id}
                className="rounded-xl border border-[#E6E5E0] bg-white p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFECE5]">
                  <div>
                    <p className="text-[16px] font-semibold text-[#111111]">Order #{ord.orderNumber}</p>
                    <p className="text-[13px] text-[#62625E] mt-0.5">
                      {new Date(ord.createdAt).toLocaleDateString()} &middot;{' '}
                      {ord.subOrders.map((s) => s.vendor.storeName).join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusPill status={ord.paymentStatus} />
                    <Price amount={ord.grandTotal} className="text-[16px] font-semibold tabular-nums text-[#111111]" />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center gap-2 shrink-0">
                      {thumbs.map((item) => (
                        <div
                          key={item.id}
                          className="h-14 w-11 rounded-lg overflow-hidden border border-[#E6E5E0] bg-[#F4F3EE]"
                        >
                          {item.imageSnapshot && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageSnapshot}
                              alt={item.titleSnapshot}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1.5 min-w-0">
                      {ord.subOrders.map((so) => (
                        <StatusPill
                          key={so.id}
                          status={so.fulfillmentStatus}
                          label={`${so.vendor.storeName}: ${so.fulfillmentStatus.replace(/_/g, ' ')}`}
                        />
                      ))}
                    </div>
                  </div>

                  <Link
                    href={`/account/orders/${ord.id}`}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#D9D8D2] bg-white px-4 text-[13px] font-medium text-[#111111] hover:bg-[#F7F7F5] shrink-0"
                  >
                    <span>Track &amp; Manage</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(data?.pagination.totalPages ?? 1) > 1 && (
        <div className="flex items-center justify-between text-[13px] text-[#62625E]">
          <span>
            Page {page} of {data?.pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <AdminButton variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </AdminButton>
            <AdminButton
              variant="secondary"
              size="sm"
              disabled={page >= (data?.pagination.totalPages ?? 1)}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </AdminButton>
          </div>
        </div>
      )}
    </div>
  );
}
