'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { DataTable } from '@/components/ui/Table';

interface AdminVendorsResponse {
  applications: Array<{
    id: string;
    storeName: string;
    slug: string;
    city?: string;
    niche?: string;
    kycSignedUrl?: string | null;
    owner: { fullName: string; email: string };
  }>;
  activeVendors: Array<{
    id: string;
    storeName: string;
    slug: string;
    status: string;
    commissionPct?: string | null;
    _count: { products: number; subOrders: number };
  }>;
  payouts: Array<{
    id: string;
    amount: string;
    method: string;
    target: string;
    status: string;
    refNo?: string | null;
    vendor: { storeName: string };
  }>;
}

export default function AdminVendorsPage() {
  const queryClient = useQueryClient();
  const [commInputs, setCommInputs] = useState<Record<string, string>>({});
  const [refInputs, setRefInputs] = useState<Record<string, string>>({});

  const { data } = useQuery({
    queryKey: ['admin-vendors'],
    queryFn: () => apiFetch<AdminVendorsResponse>('/admin/vendors'),
  });

  const handleVendorStatus = async (id: string, status: 'approved' | 'suspended' | 'rejected') => {
    await apiFetch(`/admin/vendors/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await queryClient.invalidateQueries({ queryKey: ['admin-vendors'] });
  };

  const handleCommissionOverride = async (id: string) => {
    const val = Number(commInputs[id]);
    if (!Number.isFinite(val)) return;
    await apiFetch(`/admin/vendors/${id}/commission`, {
      method: 'PATCH',
      body: JSON.stringify({ commissionPct: val }),
    });
    await queryClient.invalidateQueries({ queryKey: ['admin-vendors'] });
  };

  const handlePayout = async (id: string, status: 'paid' | 'rejected') => {
    await apiFetch(`/admin/payouts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, refNo: refInputs[id] || `TX-${Date.now()}` }),
    });
    await queryClient.invalidateQueries({ queryKey: ['admin-vendors'] });
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E7E5DF] pb-4">
        <p className="kicker text-[#8C6239]">SELLER GOVERNANCE</p>
        <h1 className="font-display text-2xl font-semibold text-[#141416] mt-1">Vendors &amp; Payout Control</h1>
      </div>

      {/* S1: Vendor Applications Queue */}
      <section className="space-y-3">
        <h2 className="kicker text-[#52525B]">01 / Vendor KYC Applications Queue</h2>
        <DataTable headers={['Store', 'Owner', 'City & Niche', 'KYC Document', 'Decision']}>
          {(data?.applications || []).map((v) => (
            <tr key={v.id}>
              <td className="px-4 py-3 font-medium">{v.storeName}</td>
              <td className="px-4 py-3 text-xs">{v.owner.fullName} ({v.owner.email})</td>
              <td className="px-4 py-3 text-xs text-[#52525B]">{v.city} &bull; {v.niche}</td>
              <td className="px-4 py-3 text-xs">
                {v.kycSignedUrl ? (
                  <a href={v.kycSignedUrl} target="_blank" rel="noreferrer" className="underline text-[#8C6239]">
                    Inspect Signed URL
                  </a>
                ) : (
                  'No document'
                )}
              </td>
              <td className="px-4 py-3 flex gap-2">
                <Button size="sm" onClick={() => handleVendorStatus(v.id, 'approved')}>Approve</Button>
                <Button size="sm" variant="danger" onClick={() => handleVendorStatus(v.id, 'rejected')}>Reject</Button>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>

      {/* S2: Active Sellers Directory */}
      <section className="space-y-3">
        <h2 className="kicker text-[#52525B]">02 / Active Sellers &amp; Commission Overrides</h2>
        <DataTable headers={['Brand', 'Products', 'Sub-Orders', 'Commission %', 'Status', 'Action']}>
          {(data?.activeVendors || []).map((v) => (
            <tr key={v.id}>
              <td className="px-4 py-3 font-medium">{v.storeName}</td>
              <td className="px-4 py-3 tabular-nums">{v._count.products}</td>
              <td className="px-4 py-3 tabular-nums">{v._count.subOrders}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    placeholder={String(v.commissionPct ?? 10)}
                    value={commInputs[v.id] ?? ''}
                    onChange={(e) => setCommInputs({ ...commInputs, [v.id]: e.target.value })}
                    className="h-8 w-16 border border-[#E7E5DF] px-2 text-xs tabular-nums"
                  />
                  <Button size="sm" variant="outline" onClick={() => handleCommissionOverride(v.id)}>
                    Set
                  </Button>
                </div>
              </td>
              <td className="px-4 py-3">
                <Badge tone={v.status === 'approved' ? 'sage' : 'crimson'}>{v.status}</Badge>
              </td>
              <td className="px-4 py-3">
                {v.status === 'approved' ? (
                  <Button size="sm" variant="outline" onClick={() => handleVendorStatus(v.id, 'suspended')}>
                    Suspend
                  </Button>
                ) : (
                  <Button size="sm" onClick={() => handleVendorStatus(v.id, 'approved')}>
                    Reactivate
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </DataTable>
      </section>

      {/* S3: Payout Withdrawal Queue */}
      <section className="space-y-3">
        <h2 className="kicker text-[#52525B]">03 / Payout Withdrawal Queue</h2>
        <DataTable headers={['Vendor', 'Amount', 'Target', 'Status', 'Bank/Tx Ref', 'Action']}>
          {(data?.payouts || []).map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-3 font-medium">{p.vendor.storeName}</td>
              <td className="px-4 py-3"><Price amount={p.amount} /></td>
              <td className="px-4 py-3 text-xs">{p.method.toUpperCase()} ({p.target})</td>
              <td className="px-4 py-3">
                <Badge tone={p.status === 'paid' ? 'sage' : p.status === 'rejected' ? 'crimson' : 'amber'}>
                  {p.status}
                </Badge>
              </td>
              <td className="px-4 py-3">
                {p.status === 'requested' ? (
                  <input
                    type="text"
                    placeholder="Bank Ref #"
                    value={refInputs[p.id] ?? ''}
                    onChange={(e) => setRefInputs({ ...refInputs, [p.id]: e.target.value })}
                    className="h-8 w-32 border border-[#E7E5DF] px-2 text-xs"
                  />
                ) : (
                  <span className="text-xs">{p.refNo || '-'}</span>
                )}
              </td>
              <td className="px-4 py-3 flex gap-2">
                {p.status === 'requested' && (
                  <>
                    <Button size="sm" onClick={() => handlePayout(p.id, 'paid')}>Mark Paid</Button>
                    <Button size="sm" variant="danger" onClick={() => handlePayout(p.id, 'rejected')}>Reject</Button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </DataTable>
      </section>
    </div>
  );
}
