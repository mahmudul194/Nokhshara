'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import { AdminButton, AdminToast, PageHeader, StatusPill } from '@/components/admin/AdminUI';

interface CouponRow {
  id: string;
  code: string;
  type: 'percentage' | 'flat';
  value: string;
  minSpend: string;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
}

export default function AdminCouponsPage() {
  const queryClient = useQueryClient();
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);
  const [form, setForm] = useState({
    code: '',
    type: 'percentage' as 'percentage' | 'flat',
    value: '10',
    minSpend: '0',
    usageLimit: '100',
    expiresAt: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
  });

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: () => apiFetch<CouponRow[]>('/admin/coupons'),
  });

  const createCoupon = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.code.trim()) return;
    try {
      await apiFetch('/admin/coupons', {
        method: 'POST',
        body: JSON.stringify({
          code: form.code.trim().toUpperCase(),
          type: form.type,
          value: Number(form.value),
          minSpend: Number(form.minSpend || 0),
          usageLimit: Number(form.usageLimit || 100),
          expiresAt: new Date(form.expiresAt).toISOString(),
        }),
      });
      setForm({ ...form, code: '' });
      await queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      setToast({ id: String(Date.now()), tone: 'success', text: 'Promo code created' });
    } catch (err) {
      setToast({ id: String(Date.now()), tone: 'error', text: err instanceof Error ? err.message : 'Create failed' });
    }
  };

  const toggle = async (c: CouponRow) => {
    await apiFetch(`/admin/coupons/${c.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    await queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
    setToast({ id: String(Date.now()), tone: 'success', text: c.isActive ? 'Coupon paused' : 'Coupon activated' });
  };

  const remove = async (id: string) => {
    await apiFetch(`/admin/coupons/${id}`, { method: 'DELETE' });
    await queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
    setToast({ id: String(Date.now()), tone: 'success', text: 'Coupon deleted' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coupons & Discounts"
        description="Create promotional codes, set expiry dates, and control usage limits."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={createCoupon} className="lg:col-span-4 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4 h-fit">
          <h2 className="text-[16px] font-semibold text-[#111111]">Create Promo Code</h2>
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Code *</label>
            <input
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="e.g. WELCOME10"
              className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px] uppercase"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Discount Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as 'percentage' | 'flat' })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px] bg-white"
              >
                <option value="percentage">Percent (%)</option>
                <option value="flat">Fixed (BDT)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Value</label>
              <input
                type="number"
                required
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Min Order (BDT)</label>
              <input
                type="number"
                value={form.minSpend}
                onChange={(e) => setForm({ ...form, minSpend: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Max Uses</label>
              <input
                type="number"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Expires On</label>
            <input
              type="date"
              required
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
            />
          </div>
          <AdminButton type="submit" className="w-full">
            <Plus className="h-4 w-4" />
            Create Coupon
          </AdminButton>
        </form>

        <div className="lg:col-span-8 rounded-xl border border-[#E6E5E0] bg-white overflow-hidden h-fit">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
              <tr>
                <th className="px-6 py-3">Code</th>
                <th className="px-6 py-3">Discount</th>
                <th className="px-6 py-3">Used</th>
                <th className="px-6 py-3">Expires</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#7A7A75]">
                    Loading coupons...
                  </td>
                </tr>
              ) : coupons.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#7A7A75]">
                    No promo codes created yet.
                  </td>
                </tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-6 py-4 font-semibold tracking-wide text-[#111111]">{c.code}</td>
                    <td className="px-6 py-4 tabular-nums">
                      {c.type === 'percentage' ? `${Number(c.value)}% off` : <Price amount={c.value} />}
                    </td>
                    <td className="px-6 py-4 tabular-nums">
                      {c.usedCount} / {c.usageLimit}
                    </td>
                    <td className="px-6 py-4 text-[13px] text-[#62625E]">
                      {new Date(c.expiresAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <StatusPill status={c.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-1.5">
                        <AdminButton variant="secondary" size="sm" onClick={() => toggle(c)}>
                          {c.isActive ? 'Pause' : 'Enable'}
                        </AdminButton>
                        <AdminButton variant="ghost" size="sm" className="text-[#9F1239]" onClick={() => remove(c.id)}>
                          <Trash2 className="h-4 w-4" />
                        </AdminButton>
                      </div>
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
