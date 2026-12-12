'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DataTable } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { ToastBanner, type ToastMessage } from '@/components/ui/Toast';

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
  pagination: { page: number; totalPages: number };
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
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [commInputs, setCommInputs] = useState<Record<string, string>>({});
  const [kycPreviewUrl, setKycPreviewUrl] = useState<string | null>(null);
  const [infoModal, setInfoModal] = useState<{ id: string; storeName: string } | null>(null);
  const [infoNote, setInfoNote] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [newVendor, setNewVendor] = useState({
    ownerName: '',
    email: '',
    phone: '',
    password: '',
    storeName: '',
    slug: '',
    city: 'Dhaka',
    niche: 'Minimalist Apparel',
    commissionPct: '10',
  });
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const { data } = useQuery({
    queryKey: ['admin-vendors', q, statusFilter, page],
    queryFn: () =>
      apiFetch<AdminVendorsResponse>(
        `/admin/vendors?q=${encodeURIComponent(q)}&status=${statusFilter}&page=${page}&limit=10`,
      ),
  });

  const handleVendorStatus = async (
    id: string,
    status: 'approved' | 'suspended' | 'rejected' | 'pending',
    note?: string,
  ) => {
    try {
      await apiFetch(`/admin/vendors/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, note }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-vendors'] });
      notify('success', note ? 'Requested additional KYC information' : `Vendor status updated to ${status}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Action failed');
    }
  };

  const handleCommissionOverride = async (id: string) => {
    const val = Number(commInputs[id]);
    if (!Number.isFinite(val)) return;
    try {
      await apiFetch(`/admin/vendors/${id}/commission`, {
        method: 'PATCH',
        body: JSON.stringify({ commissionPct: val }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-vendors'] });
      notify('success', `Commission updated to ${val}%`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Commission update failed');
    }
  };

  const handleCreateVendor = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/vendors', {
        method: 'POST',
        body: JSON.stringify({
          ...newVendor,
          commissionPct: Number(newVendor.commissionPct || 10),
        }),
      });
      setAddOpen(false);
      setNewVendor({
        ownerName: '',
        email: '',
        phone: '',
        password: '',
        storeName: '',
        slug: '',
        city: 'Dhaka',
        niche: 'Minimalist Apparel',
        commissionPct: '10',
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-vendors'] });
      notify('success', 'Vendor created and approved');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create vendor');
    }
  };

  return (
    <div className="space-y-12">
      <div className="border-b border-[#D2CFC5] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker text-[#1B3B2B]">SELLER GOVERNANCE</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111111] mt-1">
            Vendors &amp; KYC Control
          </h1>
        </div>
        <Button onClick={() => setAddOpen(true)}>+ Add Vendor</Button>
      </div>

      {/* S1: Vendor Applications Queue */}
      <section className="space-y-4">
        <h2 className="kicker text-[#4A4A48]">01 / Vendor KYC Applications Queue</h2>
        <DataTable headers={['Store', 'Owner', 'City & Niche', 'KYC Document', 'Decision']}>
          {(data?.applications || []).map((v) => (
            <tr key={v.id}>
              <td className="font-medium">{v.storeName}</td>
              <td>{v.owner.fullName} ({v.owner.email})</td>
              <td className="text-[#4A4A48]">{v.city} &bull; {v.niche}</td>
              <td>
                {v.kycSignedUrl ? (
                  <button
                    type="button"
                    onClick={() => setKycPreviewUrl(v.kycSignedUrl!)}
                    className="underline text-[#1B3B2B] font-medium"
                  >
                    View Signed KYC
                  </button>
                ) : (
                  'No document'
                )}
              </td>
              <td>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => handleVendorStatus(v.id, 'approved')}>Approve</Button>
                  <Button size="sm" variant="outline" onClick={() => setInfoModal({ id: v.id, storeName: v.storeName })}>
                    Request Info
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleVendorStatus(v.id, 'rejected')}>Reject</Button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>

      {/* S2: Active Sellers Directory */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="kicker text-[#4A4A48]">02 / Sellers Directory &amp; Commission Overrides</h2>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search store or city..."
              className="min-h-[44px] border border-[#D2CFC5] bg-white px-4 text-[15px]"
            />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="min-h-[44px] border border-[#D2CFC5] bg-white px-3 text-[15px]"
            >
              <option value="all">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="suspended">Suspended</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        <DataTable headers={['Brand', 'Products', 'Sub-Orders', 'Commission %', 'Status', 'Action']}>
          {(data?.activeVendors || []).map((v) => (
            <tr key={v.id}>
              <td className="font-medium">{v.storeName}</td>
              <td className="tabular-nums">{v._count.products}</td>
              <td className="tabular-nums">{v._count.subOrders}</td>
              <td>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder={String(v.commissionPct ?? 10)}
                    value={commInputs[v.id] ?? ''}
                    onChange={(e) => setCommInputs({ ...commInputs, [v.id]: e.target.value })}
                    className="min-h-[44px] w-20 border border-[#D2CFC5] px-3 text-[15px] tabular-nums"
                  />
                  <Button size="sm" variant="outline" onClick={() => handleCommissionOverride(v.id)}>
                    Set
                  </Button>
                </div>
              </td>
              <td>
                <Badge tone={v.status === 'approved' ? 'sage' : 'crimson'}>{v.status}</Badge>
              </td>
              <td>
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

        {data && data.pagination.totalPages > 1 && (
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
      </section>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Approved Vendor">
        <form onSubmit={handleCreateVendor} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Store Name"
              required
              value={newVendor.storeName}
              onChange={(e) => {
                const storeName = e.target.value;
                const autoSlug = storeName
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '-')
                  .replace(/^-|-$/g, '');
                setNewVendor((prev) => ({
                  ...prev,
                  storeName,
                  slug: prev.slug ? prev.slug : autoSlug,
                }));
              }}
            />
            <Input
              label="Store Slug"
              required
              value={newVendor.slug}
              onChange={(e) => setNewVendor({ ...newVendor, slug: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Owner Full Name"
              required
              value={newVendor.ownerName}
              onChange={(e) => setNewVendor({ ...newVendor, ownerName: e.target.value })}
            />
            <Input
              label="Owner Email"
              type="email"
              required
              value={newVendor.email}
              onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Phone (Optional)"
              value={newVendor.phone}
              onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })}
            />
            <Input
              label="Initial Password (if new user)"
              type="password"
              placeholder="Default: Vendor@12345"
              value={newVendor.password}
              onChange={(e) => setNewVendor({ ...newVendor, password: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="City"
              value={newVendor.city}
              onChange={(e) => setNewVendor({ ...newVendor, city: e.target.value })}
            />
            <Input
              label="Niche"
              value={newVendor.niche}
              onChange={(e) => setNewVendor({ ...newVendor, niche: e.target.value })}
            />
            <Input
              label="Commission %"
              type="number"
              value={newVendor.commissionPct}
              onChange={(e) => setNewVendor({ ...newVendor, commissionPct: e.target.value })}
            />
          </div>
          <Button type="submit" className="w-full">Create &amp; Approve Vendor</Button>
        </form>
      </Modal>

      <Modal open={Boolean(kycPreviewUrl)} onClose={() => setKycPreviewUrl(null)} title="KYC Signed Document">
        <div className="space-y-4 text-base">
          <p className="text-[#4A4A48]">Short-lived signed URL (expires in 5 minutes):</p>
          <p className="break-all border border-[#D2CFC5] bg-[#F5F4F0] p-3 text-sm">{kycPreviewUrl}</p>
          <a
            href={kycPreviewUrl || '#'}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[48px] items-center bg-[#111111] px-6 text-white font-medium"
          >
            Open Document in New Tab
          </a>
        </div>
      </Modal>

      <Modal open={Boolean(infoModal)} onClose={() => setInfoModal(null)} title={`Request Info — ${infoModal?.storeName}`}>
        <div className="space-y-4">
          <textarea
            rows={4}
            value={infoNote}
            onChange={(e) => setInfoNote(e.target.value)}
            placeholder="Specify missing trade license or NID details..."
            className="w-full border border-[#D2CFC5] p-3 text-base"
          />
          <Button
            className="w-full"
            onClick={async () => {
              if (!infoModal) return;
              await handleVendorStatus(infoModal.id, 'pending', infoNote || 'Additional KYC required');
              setInfoModal(null);
              setInfoNote('');
            }}
          >
            Send Info Request
          </Button>
        </div>
      </Modal>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
