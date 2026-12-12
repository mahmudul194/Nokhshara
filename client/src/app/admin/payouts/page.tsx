'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { DataTable } from '@/components/ui/Table';
import { ToastBanner, type ToastMessage } from '@/components/ui/Toast';

interface AdminPayoutsResponse {
  payouts: Array<{
    id: string;
    amount: string;
    method: string;
    target: string;
    status: string;
    refNo?: string | null;
    createdAt: string;
    vendor: { id: string; storeName: string; slug: string };
  }>;
  pagination: { page: number; total: number; totalPages: number };
}

export default function AdminPayoutsPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [refInputs, setRefInputs] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const { data } = useQuery({
    queryKey: ['admin-payouts', statusFilter, page],
    queryFn: () =>
      apiFetch<AdminPayoutsResponse>(`/admin/payouts?status=${statusFilter}&page=${page}`),
  });

  const handlePayout = async (id: string, status: 'paid' | 'rejected') => {
    try {
      await apiFetch(`/admin/payouts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, refNo: refInputs[id] || `TX-${Date.now()}` }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-payouts'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-overview-badge'] });
      notify('success', `Payout marked ${status}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Payout update failed');
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#D2CFC5] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker text-[#1B3B2B]">ESCROW &amp; SETTLEMENT</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111111] mt-1">
            Vendor Payouts
          </h1>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="min-h-[44px] border border-[#D2CFC5] bg-white px-4 text-[15px]"
        >
          <option value="all">All Statuses</option>
          <option value="requested">Requested</option>
          <option value="processing">Processing</option>
          <option value="paid">Paid</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <DataTable headers={['Vendor', 'Amount', 'Method & Target', 'Bank / MFS Ref', 'Status', 'Action']}>
        {(data?.payouts || []).map((p) => (
          <tr key={p.id}>
            <td className="font-medium">{p.vendor.storeName}</td>
            <td className="tabular-nums font-medium"><Price amount={p.amount} /></td>
            <td className="text-[#4A4A48]">{p.method} &bull; {p.target}</td>
            <td>
              {p.status === 'paid' || p.status === 'rejected' ? (
                <span className="text-sm text-[#4A4A48]">{p.refNo || '—'}</span>
              ) : (
                <input
                  type="text"
                  placeholder="TX Ref #"
                  value={refInputs[p.id] ?? p.refNo ?? ''}
                  onChange={(e) => setRefInputs({ ...refInputs, [p.id]: e.target.value })}
                  className="min-h-[44px] w-40 border border-[#D2CFC5] px-3 text-[15px]"
                />
              )}
            </td>
            <td>
              <Badge
                tone={
                  p.status === 'paid'
                    ? 'success'
                    : p.status === 'rejected'
                      ? 'danger'
                      : 'warning'
                }
              >
                {p.status}
              </Badge>
            </td>
            <td>
              {p.status === 'requested' || p.status === 'processing' ? (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handlePayout(p.id, 'paid')}>Mark Paid</Button>
                  <Button size="sm" variant="danger" onClick={() => handlePayout(p.id, 'rejected')}>
                    Reject
                  </Button>
                </div>
              ) : (
                <span className="text-sm text-[#686865]">Settled</span>
              )}
            </td>
          </tr>
        ))}
      </DataTable>

      {data && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-[14px] tabular-nums text-[#4A4A48]">
            Page {page} of {data.pagination.totalPages}
          </span>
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

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
