'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  AdminButton,
  AdminToast,
  ConfirmDialog,
  PageHeader,
  SlideOver,
  StatusPill,
} from '@/components/admin/AdminUI';

interface AddressItem {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  city: string;
  area: string;
  street: string;
  postal: string;
  isDefault: boolean;
}

const EMPTY_FORM = {
  label: 'Home',
  recipient: '',
  phone: '',
  city: 'Dhaka',
  area: '',
  street: '',
  postal: '',
  isDefault: true,
};

export default function CustomerAddressesPage() {
  const queryClient = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<AddressItem | null>(null);
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ['customer-addresses'],
    queryFn: () => apiFetch<AddressItem[]>('/customer/addresses'),
  });

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDrawerOpen(true);
  };

  const openEdit = (addr: AddressItem) => {
    setEditingId(addr.id);
    setForm({
      label: addr.label,
      recipient: addr.recipient,
      phone: addr.phone,
      city: addr.city,
      area: addr.area,
      street: addr.street,
      postal: addr.postal,
      isDefault: addr.isDefault,
    });
    setDrawerOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await apiFetch(`/customer/addresses/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch('/customer/addresses', {
          method: 'POST',
          body: JSON.stringify(form),
        });
      }
      await queryClient.invalidateQueries({ queryKey: ['customer-addresses'] });
      await queryClient.invalidateQueries({ queryKey: ['customer-overview'] });
      setDrawerOpen(false);
      setToast({ id: String(Date.now()), tone: 'success', text: editingId ? 'Address updated' : 'Address saved' });
    } catch (err) {
      setToast({ id: String(Date.now()), tone: 'error', text: err instanceof Error ? err.message : 'Save failed' });
    }
  };

  const setDefault = async (addr: AddressItem) => {
    await apiFetch(`/customer/addresses/${addr.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ ...addr, isDefault: true }),
    });
    await queryClient.invalidateQueries({ queryKey: ['customer-addresses'] });
    await queryClient.invalidateQueries({ queryKey: ['customer-overview'] });
    setToast({ id: String(Date.now()), tone: 'success', text: 'Default address updated' });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    await apiFetch(`/customer/addresses/${deleteTarget.id}`, { method: 'DELETE' });
    await queryClient.invalidateQueries({ queryKey: ['customer-addresses'] });
    await queryClient.invalidateQueries({ queryKey: ['customer-overview'] });
    setDeleteTarget(null);
    setToast({ id: String(Date.now()), tone: 'success', text: 'Address deleted' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Addresses"
        description="Save delivery addresses for faster checkout."
        actions={
          <AdminButton onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Add Address
          </AdminButton>
        }
      />

      {isLoading ? (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-10 text-center text-[14px] text-[#7A7A75]">
          Loading addresses...
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-xl border border-[#E6E5E0] bg-white p-12 text-center space-y-4">
          <p className="text-[15px] text-[#52524E]">No addresses saved yet.</p>
          <AdminButton onClick={openAdd}>Add Your First Address</AdminButton>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="rounded-xl border border-[#E6E5E0] bg-white p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-[#111111]">{addr.label}</span>
                  {addr.isDefault && <StatusPill status="active" label="Default" />}
                </div>
                <div className="text-[14px] text-[#52524E] space-y-0.5 leading-relaxed">
                  <p className="font-medium text-[#111111]">{addr.recipient}</p>
                  <p>{addr.phone}</p>
                  <p>{addr.street}</p>
                  <p>
                    {addr.area}, {addr.city} {addr.postal}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#EFECE5]">
                <AdminButton variant="secondary" size="sm" onClick={() => openEdit(addr)}>
                  Edit
                </AdminButton>
                {!addr.isDefault && (
                  <AdminButton variant="ghost" size="sm" onClick={() => setDefault(addr)}>
                    Set as default
                  </AdminButton>
                )}
                <AdminButton
                  variant="ghost"
                  size="sm"
                  className="ml-auto text-[#9F1239]"
                  onClick={() => setDeleteTarget(addr)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </AdminButton>
              </div>
            </div>
          ))}
        </div>
      )}

      <SlideOver
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingId ? 'Edit Address' : 'Add New Address'}
        footer={
          <>
            <AdminButton variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="address-form">
              Save Address
            </AdminButton>
          </>
        }
      >
        <form id="address-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Label</label>
              <input
                required
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="Home / Office"
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Recipient Name *</label>
              <input
                required
                value={form.recipient}
                onChange={(e) => setForm({ ...form, recipient: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Phone *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">City *</label>
              <input
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Area *</label>
              <input
                required
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Postal Code</label>
              <input
                value={form.postal}
                onChange={(e) => setForm({ ...form, postal: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Street Address *</label>
            <textarea
              required
              rows={3}
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              className="w-full rounded-lg border border-[#D9D8D2] p-3 text-[14px]"
            />
          </div>

          <label className="flex items-center gap-2.5 text-[14px] text-[#111111] cursor-pointer">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
              className="h-4 w-4 rounded border-[#D9D8D2]"
            />
            <span>Set as my default shipping address</span>
          </label>
        </form>
      </SlideOver>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete address?"
        message={`Remove "${deleteTarget?.label}" from your saved addresses?`}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
