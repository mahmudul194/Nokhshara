'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { AdminButton, AdminToast, PageHeader, StatusPill } from '@/components/admin/AdminUI';

interface ReturnItem {
  id: string;
  requestType: string;
  reason: string;
  status: string;
  user: { fullName: string };
  orderItem: { titleSnapshot: string };
  subOrder: { vendor: { storeName: string } };
}

export default function AdminReturnsPage() {
  const queryClient = useQueryClient();
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-returns-page'],
    queryFn: () => apiFetch<{ returns: ReturnItem[] }>('/admin/operations?page=1'),
  });

  const resolve = async (id: string, resolution: 'refund_buyer' | 'release_escrow') => {
    try {
      await apiFetch(`/admin/disputes/${id}/resolve`, {
        method: 'PATCH',
        body: JSON.stringify({ resolution }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-returns-page'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-overview-badge'] });
      setToast({
        id: String(Date.now()),
        tone: 'success',
        text: resolution === 'refund_buyer' ? 'Refund approved for buyer' : 'Payment released to seller',
      });
    } catch (err) {
      setToast({
        id: String(Date.now()),
        tone: 'error',
        text: err instanceof Error ? err.message : 'Action failed',
      });
    }
  };

  const rows = data?.returns ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Returns & Refunds"
        description="Review customer return or size-exchange requests and decide whether to refund or release funds to the seller."
      />

      <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
              <tr>
                <th className="px-6 py-3">Item</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Seller</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Reason</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-[#7A7A75]">
                    Loading requests...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-[#7A7A75]">
                    No return or refund requests right now.
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-6 py-4 font-medium text-[#111111]">{r.orderItem?.titleSnapshot}</td>
                    <td className="px-6 py-4 text-[#52524E]">{r.user?.fullName}</td>
                    <td className="px-6 py-4 text-[#52524E]">{r.subOrder?.vendor?.storeName}</td>
                    <td className="px-6 py-4 capitalize text-[#3F3F3C]">{r.requestType.replace(/_/g, ' ')}</td>
                    <td className="px-6 py-4 text-[#52524E] max-w-xs truncate">{r.reason}</td>
                    <td className="px-6 py-4">
                      <StatusPill status={r.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      {r.status === 'pending' || r.status === 'approved' ? (
                        <div className="flex justify-end gap-2">
                          <AdminButton variant="danger" size="sm" onClick={() => resolve(r.id, 'refund_buyer')}>
                            Refund Buyer
                          </AdminButton>
                          <AdminButton variant="secondary" size="sm" onClick={() => resolve(r.id, 'release_escrow')}>
                            Release to Seller
                          </AdminButton>
                        </div>
                      ) : (
                        <span className="text-[12px] text-[#7A7A75]">Closed</span>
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
