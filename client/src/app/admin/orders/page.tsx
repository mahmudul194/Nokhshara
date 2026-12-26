'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import {
  AdminButton,
  AdminToast,
  PageHeader,
  SlideOver,
  StatusPill,
  TabBar,
} from '@/components/admin/AdminUI';

interface AdminOrderRow {
  id: string;
  orderNumber: string;
  grandTotal: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt?: string;
  subOrders: Array<{
    id: string;
    fulfillmentStatus: string;
    vendor: { storeName: string };
  }>;
}

interface AdminOpsPayload {
  orders: AdminOrderRow[];
  ordersPagination: { page: number; totalPages: number };
}

const ORDER_STATUSES = ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];

function AdminOrdersInner() {
  const sp = useSearchParams();
  const queryClient = useQueryClient();
  const [q, setQ] = useState(sp.get('q') || '');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminOrderRow | null>(null);
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders-page', q, status, page],
    queryFn: () =>
      apiFetch<AdminOpsPayload>(
        `/admin/operations?orderQ=${encodeURIComponent(q)}&orderStatus=${status}&page=${page}`,
      ),
  });

  const updateSubOrder = async (subOrderId: string, nextStatus: string) => {
    try {
      await apiFetch(`/admin/sub-orders/${subOrderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-orders-page'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      setSelected((prev) =>
        prev
          ? {
              ...prev,
              subOrders: prev.subOrders.map((so) =>
                so.id === subOrderId ? { ...so, fulfillmentStatus: nextStatus } : so,
              ),
            }
          : null,
      );
      notify('success', `Package updated to ${nextStatus}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Status update failed');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Track every customer order and update shipping status for each seller package."
      />

      <TabBar
        active={status}
        onChange={(id) => {
          setStatus(id);
          setPage(1);
        }}
        tabs={[
          { id: 'all', label: 'All Orders' },
          { id: 'pending', label: 'Pending' },
          { id: 'shipped', label: 'Shipped' },
          { id: 'delivered', label: 'Delivered' },
          { id: 'cancelled', label: 'Cancelled' },
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="h-4 w-4 text-[#7A7A75] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search by order number..."
            className="w-full h-10 rounded-lg border border-[#D9D8D2] bg-white pl-9 pr-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
              <tr>
                <th className="px-6 py-3">Order</th>
                <th className="px-6 py-3">Seller Packages</th>
                <th className="px-6 py-3">Payment Method</th>
                <th className="px-6 py-3">Payment</th>
                <th className="px-6 py-3 text-right">Total</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#7A7A75]">
                    Loading orders...
                  </td>
                </tr>
              ) : (data?.orders ?? []).length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#7A7A75]">
                    No orders match your filters.
                  </td>
                </tr>
              ) : (
                (data?.orders ?? []).map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-6 py-4 font-semibold text-[#111111]">#{order.orderNumber}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {order.subOrders.map((so) => (
                          <span
                            key={so.id}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#F4F3EE] px-2 py-1 text-[12px] text-[#3F3F3C]"
                          >
                            <span>{so.vendor.storeName}</span>
                            <StatusPill status={so.fulfillmentStatus} />
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 uppercase text-[12px] font-medium text-[#52524E]">
                      {order.paymentMethod}
                    </td>
                    <td className="px-6 py-4">
                      <StatusPill status={order.paymentStatus} />
                    </td>
                    <td className="px-6 py-4 text-right font-semibold tabular-nums">
                      <Price amount={order.grandTotal} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <AdminButton variant="secondary" size="sm" onClick={() => setSelected(order)}>
                        Manage
                      </AdminButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {(data?.ordersPagination.totalPages ?? 1) > 1 && (
          <div className="flex items-center justify-between border-t border-[#E6E5E0] px-6 py-3 text-[13px] text-[#62625E]">
            <span>
              Page {page} of {data?.ordersPagination.totalPages}
            </span>
            <div className="flex gap-2">
              <AdminButton variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </AdminButton>
              <AdminButton
                variant="secondary"
                size="sm"
                disabled={page >= (data?.ordersPagination.totalPages ?? 1)}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </AdminButton>
            </div>
          </div>
        )}
      </div>

      <SlideOver
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Order #${selected.orderNumber}` : ''}
        subtitle={selected ? `${selected.paymentMethod.toUpperCase()} · ${selected.paymentStatus}` : ''}
      >
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center justify-between rounded-xl border border-[#E6E5E0] bg-[#FAFAF8] p-4">
              <div>
                <p className="text-[12px] text-[#62625E]">Order Total</p>
                <Price amount={selected.grandTotal} className="text-[22px] font-semibold text-[#111111]" />
              </div>
              <StatusPill status={selected.paymentStatus} />
            </div>

            <div className="space-y-3">
              <h3 className="text-[14px] font-semibold text-[#111111]">
                Seller Packages ({selected.subOrders.length})
              </h3>
              {selected.subOrders.map((so) => (
                <div key={so.id} className="rounded-xl border border-[#E6E5E0] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[15px] font-medium text-[#111111]">{so.vendor.storeName}</p>
                    <StatusPill status={so.fulfillmentStatus} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[12px] text-[#62625E]">Update delivery status</label>
                    <select
                      value={so.fulfillmentStatus}
                      onChange={(e) => updateSubOrder(so.id, e.target.value)}
                      className="w-full h-10 rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] capitalize focus:border-[#1B3B2B] focus:outline-none"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </SlideOver>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="py-12 text-sm text-[#62625E]">Loading orders...</div>}>
      <AdminOrdersInner />
    </Suspense>
  );
}
