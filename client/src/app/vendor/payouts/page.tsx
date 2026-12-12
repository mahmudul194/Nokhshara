'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch, getApiBase } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Price } from '@/components/ui/Price';
import { DataTable } from '@/components/ui/Table';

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
  const { data } = useQuery({
    queryKey: ['vendor-payouts'],
    queryFn: () => apiFetch<PayoutsResponse>('/vendor/payouts'),
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('bank');
  const [target, setTarget] = useState('');
  const [error, setError] = useState('');

  const handleRequest = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/vendor/payouts/request', {
        method: 'POST',
        body: JSON.stringify({ amount: Number(amount), method, target }),
      });
      await queryClient.invalidateQueries({ queryKey: ['vendor-payouts'] });
      setModalOpen(false);
      setAmount('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D2CFC5] pb-4">
        <div>
          <p className="kicker text-[#1B3B2B]">FINANCE &amp; ESCROW</p>
          <h1 className="font-display text-2xl font-semibold text-[#111111] mt-1">Earnings &amp; Payouts</h1>
        </div>
        <div className="flex items-center gap-3">
          <a href={`${getApiBase()}/vendor/payouts/export`} className="text-xs underline underline-offset-4">
            Export CSV Ledger
          </a>
          <Button onClick={() => setModalOpen(true)}>Request Payout</Button>
        </div>
      </div>

      {/* S1: 3 Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-1">
          <p className="kicker text-[#1B5E20]">Available for Payout</p>
          <Price amount={data?.balances.availableForPayout ?? 0} className="font-display text-2xl font-semibold" />
        </div>
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-1">
          <p className="kicker text-[#8D4E00]">Pending Escrow (7-Day Hold)</p>
          <Price amount={data?.balances.pendingEscrow ?? 0} className="font-display text-2xl font-semibold" />
        </div>
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-1">
          <p className="kicker text-[#686865]">Total Withdrawn</p>
          <Price amount={data?.balances.totalWithdrawn ?? 0} className="font-display text-2xl font-semibold" />
        </div>
      </div>

      {/* S3: Commission Ledger */}
      <div className="space-y-3">
        <h2 className="kicker text-[#4A4A48]">Commission Ledger</h2>
        <DataTable headers={['Order', 'Method', 'Gross', 'Platform Comm.', 'Net Credit', 'Escrow']}>
          {(data?.ledger || []).map((row) => (
            <tr key={row.id}>
              <td className="px-4 py-3 font-medium">{row.order.orderNumber}</td>
              <td className="px-4 py-3 uppercase text-xs">{row.order.paymentMethod}</td>
              <td className="px-4 py-3"><Price amount={row.subTotal} /></td>
              <td className="px-4 py-3 text-[#B71C1C]"><Price amount={row.commissionAmount} /></td>
              <td className="px-4 py-3 font-medium"><Price amount={row.vendorNet} /></td>
              <td className="px-4 py-3">
                <Badge tone={row.escrowStatus === 'released' ? 'sage' : 'amber'}>{row.escrowStatus}</Badge>
              </td>
            </tr>
          ))}
        </DataTable>
      </div>

      {/* Payout History */}
      <div className="space-y-3">
        <h2 className="kicker text-[#4A4A48]">Payout History</h2>
        <DataTable headers={['Date', 'Method', 'Target', 'Amount', 'Status', 'Ref']}>
          {(data?.payouts || []).map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-3 text-xs">{new Date(p.createdAt).toLocaleDateString()}</td>
              <td className="px-4 py-3 uppercase text-xs">{p.method}</td>
              <td className="px-4 py-3 text-xs">{p.target}</td>
              <td className="px-4 py-3"><Price amount={p.amount} /></td>
              <td className="px-4 py-3">
                <Badge tone={p.status === 'paid' ? 'sage' : p.status === 'rejected' ? 'crimson' : 'amber'}>
                  {p.status}
                </Badge>
              </td>
              <td className="px-4 py-3 text-xs">{p.refNo || '-'}</td>
            </tr>
          ))}
        </DataTable>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Request Payout Withdrawal">
        <form onSubmit={handleRequest} className="space-y-4">
          {error && <div className="border border-[#B71C1C] bg-[#FFF1F2] p-3 text-xs text-[#B71C1C]">{error}</div>}
          <Input label="Amount (BDT)" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required />
          <div className="space-y-1.5">
            <label className="kicker text-[#4A4A48]">Payout Target</label>
            <select value={method} onChange={(e) => setMethod(e.target.value)} className="h-10 w-full border border-[#D2CFC5] px-3 text-sm">
              <option value="bank">Bank Transfer</option>
              <option value="bkash">bKash Merchant</option>
              <option value="nagad">Nagad Merchant</option>
            </select>
          </div>
          <Input label="Account / Wallet Number" value={target} onChange={(e) => setTarget(e.target.value)} required />
          <Button type="submit" className="w-full">Submit Withdrawal Request</Button>
        </form>
      </Modal>
    </div>
  );
}
