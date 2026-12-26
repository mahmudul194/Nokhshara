'use client';

import { Suspense, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ExternalLink, Plus, Search } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  AdminButton,
  AdminToast,
  PageHeader,
  SlideOver,
  StatusPill,
  TabBar,
} from '@/components/admin/AdminUI';

interface VendorApp {
  id: string;
  storeName: string;
  slug: string;
  city?: string;
  niche?: string;
  kycSignedUrl?: string | null;
  owner: { fullName: string; email: string };
}

interface VendorRow {
  id: string;
  storeName: string;
  slug: string;
  status: string;
  commissionPct?: string | null;
  _count: { products: number; subOrders: number };
}

interface AdminVendorsPayload {
  applications: VendorApp[];
  activeVendors: VendorRow[];
  pagination: { page: number; totalPages: number };
}

function AdminVendorsInner() {
  const sp = useSearchParams();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'apps' | 'all'>('all');
  const [q, setQ] = useState(sp.get('q') || '');
  const [page, setPage] = useState(1);
  const [commInputs, setCommInputs] = useState<Record<string, string>>({});
  const [reviewApp, setReviewApp] = useState<VendorApp | null>(null);
  const [infoNote, setInfoNote] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const [newVendor, setNewVendor] = useState({
    ownerName: '',
    email: '',
    phone: '',
    password: '',
    storeName: '',
    city: 'Dhaka',
    niche: 'Minimalist Apparel',
    commissionPct: '10',
  });

  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-vendors', q, page],
    queryFn: () =>
      apiFetch<AdminVendorsPayload>(`/admin/vendors?q=${encodeURIComponent(q)}&status=all&page=${page}`),
  });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin-vendors'] });
    await queryClient.invalidateQueries({ queryKey: ['admin-overview-badge'] });
  };

  const setStatus = async (id: string, status: 'approved' | 'rejected' | 'suspended' | 'pending', reason?: string) => {
    try {
      await apiFetch(`/admin/vendors/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reason }),
      });
      await refresh();
      setReviewApp(null);
      setInfoNote('');
      notify('success', `Seller marked ${status}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const saveCommission = async (id: string, pct: number) => {
    try {
      await apiFetch(`/admin/vendors/${id}/commission`, {
        method: 'PATCH',
        body: JSON.stringify({ commissionPct: pct }),
      });
      await refresh();
      notify('success', `Commission updated to ${pct}%`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const slug = newVendor.storeName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    try {
      await apiFetch('/admin/vendors', {
        method: 'POST',
        body: JSON.stringify({
          ...newVendor,
          slug,
          commissionPct: Number(newVendor.commissionPct || 10),
        }),
      });
      await refresh();
      setAddOpen(false);
      setNewVendor({
        ownerName: '',
        email: '',
        phone: '',
        password: '',
        storeName: '',
        city: 'Dhaka',
        niche: 'Minimalist Apparel',
        commissionPct: '10',
      });
      notify('success', 'Seller created and approved');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create seller');
    }
  };

  const apps = data?.applications ?? [];
  const vendors = data?.activeVendors ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sellers"
        description="Review new seller applications, manage store status, and set per-seller commission rates."
        actions={
          <AdminButton onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>Add Seller</span>
          </AdminButton>
        }
      />

      <TabBar
        active={tab}
        onChange={(id) => setTab(id as 'apps' | 'all')}
        tabs={[
          { id: 'all', label: 'All Sellers', count: vendors.length },
          { id: 'apps', label: 'Pending Applications', count: apps.length },
        ]}
      />

      {tab === 'apps' ? (
        <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
              <tr>
                <th className="px-6 py-3">Store Name</th>
                <th className="px-6 py-3">Owner</th>
                <th className="px-6 py-3">City / Focus</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {apps.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-[#7A7A75]">
                    No pending seller applications.
                  </td>
                </tr>
              ) : (
                apps.map((app) => (
                  <tr key={app.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-6 py-4 font-semibold text-[#111111]">{app.storeName}</td>
                    <td className="px-6 py-4">
                      <p className="text-[#111111]">{app.owner.fullName}</p>
                      <p className="text-[12px] text-[#7A7A75]">{app.owner.email}</p>
                    </td>
                    <td className="px-6 py-4 text-[#52524E]">
                      {[app.city, app.niche].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <AdminButton variant="secondary" size="sm" onClick={() => setReviewApp(app)}>
                        Review
                      </AdminButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="relative max-w-md">
            <Search className="h-4 w-4 text-[#7A7A75] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search seller store name..."
              className="w-full h-10 rounded-lg border border-[#D9D8D2] bg-white pl-9 pr-3 text-[14px]"
            />
          </div>

          <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[14px]">
                <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
                  <tr>
                    <th className="px-6 py-3">Seller</th>
                    <th className="px-6 py-3">Products</th>
                    <th className="px-6 py-3">Orders</th>
                    <th className="px-6 py-3">Commission %</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE5]">
                  {isLoading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-[#7A7A75]">
                        Loading sellers...
                      </td>
                    </tr>
                  ) : vendors.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-[#7A7A75]">
                        No sellers found.
                      </td>
                    </tr>
                  ) : (
                    vendors.map((v) => (
                      <tr key={v.id} className="hover:bg-[#FAFAF8]">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-[#111111]">{v.storeName}</p>
                          <p className="text-[12px] text-[#7A7A75]">/stores/{v.slug}</p>
                        </td>
                        <td className="px-6 py-4 tabular-nums">{v._count.products}</td>
                        <td className="px-6 py-4 tabular-nums">{v._count.subOrders}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              max={50}
                              value={commInputs[v.id] ?? String(v.commissionPct ?? 10)}
                              onChange={(e) => setCommInputs({ ...commInputs, [v.id]: e.target.value })}
                              className="h-9 w-20 rounded-lg border border-[#D9D8D2] px-2.5 text-[13px] tabular-nums"
                            />
                            <AdminButton
                              variant="secondary"
                              size="sm"
                              onClick={() => saveCommission(v.id, Number(commInputs[v.id] ?? v.commissionPct ?? 10))}
                            >
                              Save
                            </AdminButton>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <StatusPill status={v.status} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          {v.status === 'approved' ? (
                            <AdminButton variant="danger" size="sm" onClick={() => setStatus(v.id, 'suspended')}>
                              Suspend
                            </AdminButton>
                          ) : (
                            <AdminButton size="sm" onClick={() => setStatus(v.id, 'approved')}>
                              Approve
                            </AdminButton>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Review Application SlideOver */}
      <SlideOver
        open={Boolean(reviewApp)}
        onClose={() => setReviewApp(null)}
        title={reviewApp?.storeName || ''}
        subtitle={reviewApp ? `${reviewApp.owner.fullName} · ${reviewApp.owner.email}` : ''}
        footer={
          reviewApp && (
            <>
              <AdminButton variant="danger" onClick={() => setStatus(reviewApp.id, 'rejected', infoNote)}>
                Reject
              </AdminButton>
              <AdminButton variant="secondary" onClick={() => setStatus(reviewApp.id, 'pending', infoNote)}>
                Request Info
              </AdminButton>
              <AdminButton onClick={() => setStatus(reviewApp.id, 'approved')}>Approve Seller</AdminButton>
            </>
          )
        }
      >
        {reviewApp && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#E6E5E0] bg-[#FAFAF8] p-4 space-y-2 text-[14px]">
              <p>
                <span className="text-[#62625E]">City:</span> {reviewApp.city || '—'}
              </p>
              <p>
                <span className="text-[#62625E]">Focus:</span> {reviewApp.niche || '—'}
              </p>
            </div>
            {reviewApp.kycSignedUrl && (
              <a
                href={reviewApp.kycSignedUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D9D8D2] px-4 text-[14px] font-medium hover:bg-[#F7F7F5]"
              >
                <ExternalLink className="h-4 w-4" />
                Open Verification Document
              </a>
            )}
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Note to seller (optional)</label>
              <textarea
                rows={3}
                value={infoNote}
                onChange={(e) => setInfoNote(e.target.value)}
                placeholder="Reason for rejection or requested documents..."
                className="w-full rounded-lg border border-[#D9D8D2] p-3 text-[14px]"
              />
            </div>
          </div>
        )}
      </SlideOver>

      {/* Add Seller SlideOver */}
      <SlideOver
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Seller"
        subtitle="Creates an approved seller account right away."
        footer={
          <>
            <AdminButton variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="add-vendor-form">
              Create Seller
            </AdminButton>
          </>
        }
      >
        <form id="add-vendor-form" onSubmit={handleAdd} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Store Name *</label>
            <input
              required
              value={newVendor.storeName}
              onChange={(e) => setNewVendor({ ...newVendor, storeName: e.target.value })}
              className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Owner Name *</label>
              <input
                required
                value={newVendor.ownerName}
                onChange={(e) => setNewVendor({ ...newVendor, ownerName: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Email *</label>
              <input
                required
                type="email"
                value={newVendor.email}
                onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Phone</label>
              <input
                value={newVendor.phone}
                onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Temporary Password</label>
              <input
                type="password"
                value={newVendor.password}
                onChange={(e) => setNewVendor({ ...newVendor, password: e.target.value })}
                placeholder="Vendor@12345"
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">City</label>
              <input
                value={newVendor.city}
                onChange={(e) => setNewVendor({ ...newVendor, city: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Commission %</label>
              <input
                type="number"
                value={newVendor.commissionPct}
                onChange={(e) => setNewVendor({ ...newVendor, commissionPct: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
          </div>
        </form>
      </SlideOver>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default function AdminVendorsPage() {
  return (
    <Suspense fallback={<div className="py-12 text-sm text-[#62625E]">Loading sellers...</div>}>
      <AdminVendorsInner />
    </Suspense>
  );
}
