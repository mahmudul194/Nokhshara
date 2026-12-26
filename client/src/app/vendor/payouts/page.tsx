'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Download } from 'lucide-react';
import { apiFetch, getApiBase } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import {
  AdminButton,
  AdminToast,
  PageHeader,
  SlideOver,
  StatCard,
  StatusPill,
  TabBar,
} from '@/components/admin/AdminUI';

interface PayoutsResponse {
  balances: {
    availableForPayout: number;
    pendingEscrow: number;
    totalWithdrawn: number;
  };
  ledger: Array<{
    id: string;
    subTotal: string;
    commissionAmount: string;
    vendorNet: string;
    escrowStatus: string;
    order: { orderNumber: string; paymentMethod: string };
  }>;
  payouts: Array<{
    id: string;
    amount: string;
    method: string;
    target: string;
    status: string;
    refNo?: string | null;
    createdAt: string;
  }>;
}

export default function VendorPayoutsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['vendor-payouts'],
    queryFn: () => apiFetch<PayoutsResponse>('/vendor/payouts'),
  });

  const [tab, setTab] = useState('ledger');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('bank');
  const [target, setTarget] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const available = data?.balances.availableForPayout ?? 0;

  const handleRequest = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiFetch('/vendor/payouts/request', {
        method: 'POST',
        body: JSON.stringify({ amount: Number(amount), method, target }),
      });
      await queryClient.invalidateQueries({ queryKey: ['vendor-payouts'] });
      setDrawerOpen(false);
      setAmount('');
      setTarget('');
      setToast({
        id: String(Date.now()),
        tone: 'success',
        text: 'Payout request submitted for admin approval.',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Earnings & Payouts"
        description="See what is available to withdraw, what is clearing escrow, and every commission line."
        actions={
          <>
            <a
              href={`${getApiBase()}/vendor/payouts/export`}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D9D8D2] bg-white px-4 text-[14px] font-medium text-[#111111] hover:bg-[#F7F7F5]"
            >
              <Download className="h-4 w-4" />
              <span>Export Ledger CSV</span>
            </a>
            <AdminButton onClick={() => setDrawerOpen(true)}>
              <span>Request Payout</span>
              <ArrowUpRight className="h-4 w-4" />
            </AdminButton>
          </>
        }
      />

      {/* 3-Bucket Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          label="Available to Withdraw"
          value={<Price amount={available} />}
          subtext="Cleared 7-day escrow hold"
          tone="success"
        />
        <StatCard
          label="Pending Escrow"
          value={<Price amount={data?.balances.pendingEscrow ?? 0} />}
          subtext="Held until 7 days after delivery"
          tone="warning"
        />
        <StatCard
          label="Total Withdrawn"
          value={<Price amount={data?.balances.totalWithdrawn ?? 0} />}
          subtext="Paid out to your accounts"
        />
      </div>

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'ledger', label: 'Commission Ledger', count: data?.ledger?.length ?? 0 },
          { id: 'history', label: 'Payout History', count: data?.payouts?.length ?? 0 },
        ]}
      />

      {tab === 'ledger' ? (
        <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[#FAFAF8] text-[12px] font-semibold uppercase tracking-[0.04em] text-[#62625E] border-b border-[#E6E5E0]">
                <tr>
                  <th className="px-5 py-3.5">Order #</th>
                  <th className="px-5 py-3.5">Payment</th>
                  <th className="px-5 py-3.5">Gross Sale</th>
                  <th className="px-5 py-3.5">Commission</th>
                  <th className="px-5 py-3.5">Your Net</th>
                  <th className="px-5 py-3.5">Escrow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEDE8]">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-[#62625E]">
                      Loading ledger...
                    </td>
                  </tr>
                ) : (data?.ledger || []).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-[#62625E]">
                      No ledger entries yet.
                    </td>
                  </tr>
                ) : (
                  (data?.ledger || []).map((row) => (
                    <tr key={row.id} className="h-14 hover:bg-[#FAFAF8]">
                      <td className="px-5 py-3 font-semibold whitespace-nowrap">#{row.order.orderNumber}</td>
                      <td className="px-5 py-3 uppercase text-[12px] font-medium text-[#52524E]">
                        {row.order.paymentMethod}
                      </td>
                      <td className="px-5 py-3 tabular-nums">
                        <Price amount={row.subTotal} />
                      </td>
                      <td className="px-5 py-3 tabular-nums text-[#9F1239]">
                        -<Price amount={row.commissionAmount} />
                      </td>
                      <td className="px-5 py-3 tabular-nums font-semibold text-[#166534]">
                        <Price amount={row.vendorNet} />
                      </td>
                      <td className="px-5 py-3">
                        <StatusPill status={row.escrowStatus} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[#FAFAF8] text-[12px] font-semibold uppercase tracking-[0.04em] text-[#62625E] border-b border-[#E6E5E0]">
                <tr>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5">Account / Wallet</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Bank Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEDE8]">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-[#62625E]">
                      Loading payouts...
                    </td>
                  </tr>
                ) : (data?.payouts || []).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-[#62625E]">
                      No payout withdrawals requested yet.
                    </td>
                  </tr>
                ) : (
                  (data?.payouts || []).map((p) => (
                    <tr key={p.id} className="h-14 hover:bg-[#FAFAF8]">
                      <td className="px-5 py-3 text-[#52524E] whitespace-nowrap">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3 uppercase text-[12px] font-medium text-[#52524E]">
                        {p.method}
                      </td>
                      <td className="px-5 py-3 text-[#3F3F3C]">{p.target}</td>
                      <td className="px-5 py-3 font-semibold tabular-nums">
                        <Price amount={p.amount} />
                      </td>
                      <td className="px-5 py-3">
                        <StatusPill status={p.status} />
                      </td>
                      <td className="px-5 py-3 text-[13px] text-[#62625E]">{p.refNo || 'Pending'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <SlideOver
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Request Payout"
        subtitle={`Available balance: ৳${available.toLocaleString()}`}
      >
        <form onSubmit={handleRequest} className="space-y-5">
          {error && (
            <div className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-[13px] text-[#9F1239]">
              {error}
            </div>
          )}

          <div className="rounded-xl border border-[#E6E5E0] bg-[#FAFAF8] p-4 space-y-1">
            <p className="text-[12px] font-medium text-[#62625E]">Available to Withdraw</p>
            <p className="text-[24px] font-semibold text-[#166534] tabular-nums">
              <Price amount={available} />
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Amount (BDT)</label>
            <input
              type="number"
              min={100}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Minimum ৳100"
              required
              className="h-11 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] tabular-nums focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Payout Method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="h-11 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
            >
              <option value="bank">Bank Transfer</option>
              <option value="bkash">bKash Merchant</option>
              <option value="nagad">Nagad Merchant</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Account / Wallet Number</label>
            <input
              type="text"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="Account number or bKash/Nagad wallet"
              required
              className="h-11 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <AdminButton type="submit" disabled={submitting} className="w-full h-11">
            {submitting ? 'Submitting...' : 'Submit Withdrawal Request'}
          </AdminButton>
        </form>
      </SlideOver>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
