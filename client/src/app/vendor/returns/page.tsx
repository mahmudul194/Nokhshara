'use client';

import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import {
  AdminButton,
  AdminToast,
  PageHeader,
  StatusPill,
  TabBar,
} from '@/components/admin/AdminUI';

interface OrderWithReturns {
  id: string;
  order: { orderNumber: string };
  items: Array<{ id: string; titleSnapshot: string; color: string; size: string; qty: number }>;
  returnsExchanges: Array<{
    id: string;
    orderItemId: string;
    requestType: string;
    status: string;
    reason: string;
    createdAt?: string;
  }>;
}

export default function VendorReturnsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState('pending');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['vendor-orders-returns'],
    queryFn: () => apiFetch<OrderWithReturns[]>('/vendor/orders?status=all'),
  });

  const rows = useMemo(() => {
    const flat: Array<{
      id: string;
      orderNumber: string;
      itemLabel: string;
      requestType: string;
      reason: string;
      status: string;
      createdAt?: string;
    }> = [];
    for (const o of orders) {
      for (const r of o.returnsExchanges || []) {
        const item = o.items.find((i) => i.id === r.orderItemId);
        flat.push({
          id: r.id,
          orderNumber: o.order.orderNumber,
          itemLabel: item ? `${item.titleSnapshot} (${item.color} · ${item.size})` : 'Order item',
          requestType: r.requestType,
          reason: r.reason,
          status: r.status,
          createdAt: r.createdAt,
        });
      }
    }
    return flat;
  }, [orders]);

  const counts = useMemo(
    () => ({
      all: rows.length,
      pending: rows.filter((r) => r.status === 'pending').length,
      approved: rows.filter((r) => r.status === 'approved').length,
      rejected: rows.filter((r) => r.status === 'rejected').length,
    }),
    [rows],
  );

  const visible = filter === 'all' ? rows : rows.filter((r) => r.status === filter);

  const decide = async (id: string, status: 'approved' | 'rejected') => {
    setBusyId(id);
    try {
      await apiFetch(`/vendor/returns/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await queryClient.invalidateQueries({ queryKey: ['vendor-orders-returns'] });
      await queryClient.invalidateQueries({ queryKey: ['vendor-overview-badge'] });
      await queryClient.invalidateQueries({ queryKey: ['vendor-overview'] });
      setToast({
        id: String(Date.now()),
        tone: 'success',
        text: `Request ${status}.`,
      });
    } catch (err) {
      setToast({
        id: String(Date.now()),
        tone: 'error',
        text: err instanceof Error ? err.message : 'Action failed.',
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Returns & Exchanges"
        description="Approve or decline customer return and size-exchange requests for your garments."
      />

      <TabBar
        active={filter}
        onChange={setFilter}
        tabs={[
          { id: 'pending', label: 'Needs Review', count: counts.pending },
          { id: 'approved', label: 'Approved', count: counts.approved },
          { id: 'rejected', label: 'Rejected', count: counts.rejected },
          { id: 'all', label: 'All Requests', count: counts.all },
        ]}
      />

      <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#FAFAF8] text-[12px] font-semibold uppercase tracking-[0.04em] text-[#62625E] border-b border-[#E6E5E0]">
              <tr>
                <th className="px-5 py-3.5">Order #</th>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Reason</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEDE8]">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#62625E]">
                    Loading requests...
                  </td>
                </tr>
              ) : visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#62625E]">
                    No return or exchange requests in this view.
                  </td>
                </tr>
              ) : (
                visible.map((r) => (
                  <tr key={r.id} className="h-16 hover:bg-[#FAFAF8]">
                    <td className="px-5 py-3 font-semibold whitespace-nowrap">#{r.orderNumber}</td>
                    <td className="px-5 py-3 min-w-[200px]">{r.itemLabel}</td>
                    <td className="px-5 py-3 capitalize whitespace-nowrap">
                      {r.requestType.replace(/_/g, ' ')}
                    </td>
                    <td className="px-5 py-3 text-[13px] text-[#52524E] max-w-[300px]">{r.reason}</td>
                    <td className="px-5 py-3">
                      <StatusPill status={r.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      {r.status === 'pending' ? (
                        <div className="inline-flex items-center gap-2">
                          <AdminButton
                            size="sm"
                            disabled={busyId === r.id}
                            onClick={() => decide(r.id, 'approved')}
                          >
                            Approve
                          </AdminButton>
                          <AdminButton
                            size="sm"
                            variant="danger"
                            disabled={busyId === r.id}
                            onClick={() => decide(r.id, 'rejected')}
                          >
                            Reject
                          </AdminButton>
                        </div>
                      ) : (
                        <span className="text-[13px] text-[#7A7A75]">Completed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
