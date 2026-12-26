'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import { AdminButton, AdminToast, PageHeader, StatusPill, TabBar } from '@/components/admin/AdminUI';

interface PayoutRow {
  id: string;
  amount: string;
  method: string;
  target: string;
  status: string;
  refNo?: string | null;
  createdAt: string;
  vendor: { id: string; storeName: string; slug: string };
}

export default function AdminPayoutsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [refs, setRefs] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-payouts', status, page],
    queryFn: () =>
      apiFetch<{ payouts: PayoutRow[]; pagination: { page: number; total: number; totalPages: number } }>(
        `/admin/payouts?status=${status}&page=${page}`,
      ),
  });

  const handleAction = async (id: string, nextStatus: 'paid' | 'rejected') => {
    try {
      await apiFetch(`/admin/payouts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus, refNo: refs[id] || `TX-${Date.now()}` }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-payouts'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-overview-badge'] });
      setToast({
        id: String(Date.now()),
        tone: 'success',
        text: nextStatus === 'paid' ? 'Marked as paid' : 'Payout rejected',
      });
    } catch (err) {
      setToast({ id: String(Date.now()), tone: 'error', text: err instanceof Error ? err.message : 'Update failed' });
    }
  };

  const exportCsv = () => {
    const rows = data?.payouts ?? [];
    const header = 'Seller,Amount,Method,Account,Status,Reference,Date\n';
    const body = rows
      .map(
        (r) =>
          `"${r.vendor.storeName}",${r.amount},${r.method},"${r.target}",${r.status},"${r.refNo || ''}",${r.createdAt}`,
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nokshara-payouts-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const rows = data?.payouts ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payouts & Escrow"
        description="Approve seller withdrawal requests and record bank or mobile wallet transfer references."
        actions={
          <AdminButton variant="secondary" onClick={exportCsv}>
            <Download className="h-4 w-4" />
            Export CSV
          </AdminButton>
        }
      />

      <TabBar
        active={status}
        onChange={(id) => {
          setStatus(id);
          setPage(1);
        }}
        tabs={[
          { id: 'all', label: 'All Payouts' },
          { id: 'requested', label: 'Pending Requests' },
          { id: 'paid', label: 'Paid' },
          { id: 'rejected', label: 'Rejected' },
        ]}
      />

      <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
              <tr>
                <th className="px-6 py-3">Seller</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Method &amp; Account</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Reference</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#7A7A75]">
                    Loading payouts...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#7A7A75]">
                    No payout records found.
                  </td>
                </tr>
              ) : (
                rows.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-6 py-4 font-semibold text-[#111111]">{p.vendor.storeName}</td>
                    <td className="px-6 py-4 font-semibold tabular-nums">
                      <Price amount={p.amount} />
                    </td>
                    <td className="px-6 py-4">
                      <p className="uppercase text-[12px] font-medium text-[#52524E]">{p.method}</p>
                      <p className="text-[13px] text-[#111111]">{p.target}</p>
                    </td>
                    <td className="px-6 py-4">
                      <StatusPill status={p.status} />
                    </td>
                    <td className="px-6 py-4">
                      {p.status === 'requested' ? (
                        <input
                          placeholder="Bank / Trx ID"
                          value={refs[p.id] ?? ''}
                          onChange={(e) => setRefs({ ...refs, [p.id]: e.target.value })}
                          className="h-9 w-40 rounded-lg border border-[#D9D8D2] px-2.5 text-[13px]"
                        />
                      ) : (
                        <span className="text-[13px] text-[#62625E]">{p.refNo || '—'}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {p.status === 'requested' ? (
                        <div className="inline-flex gap-2">
                          <AdminButton variant="danger" size="sm" onClick={() => handleAction(p.id, 'rejected')}>
                            Reject
                          </AdminButton>
                          <AdminButton size="sm" onClick={() => handleAction(p.id, 'paid')}>
                            Mark Paid
                          </AdminButton>
                        </div>
                      ) : (
                        <span className="text-[12px] text-[#7A7A75]">Settled</span>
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
