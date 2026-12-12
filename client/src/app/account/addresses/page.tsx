'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';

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

export default function CustomerAddressesPage() {
  const queryClient = useQueryClient();
  const { data: addresses = [] } = useQuery({
    queryKey: ['customer-addresses'],
    queryFn: () => apiFetch<AddressItem[]>('/customer/addresses'),
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [label, setLabel] = useState('Home');
  const [recipient, setRecipient] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Dhaka');
  const [area, setArea] = useState('');
  const [street, setStreet] = useState('');
  const [postal, setPostal] = useState('');
  const [isDefault, setIsDefault] = useState(true);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    await apiFetch('/customer/addresses', {
      method: 'POST',
      body: JSON.stringify({ label, recipient, phone, city, area, street, postal, isDefault }),
    });
    await queryClient.invalidateQueries({ queryKey: ['customer-addresses'] });
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/customer/addresses/${id}`, { method: 'DELETE' });
    await queryClient.invalidateQueries({ queryKey: ['customer-addresses'] });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#D2CFC5] pb-4">
        <div>
          <p className="kicker text-[#1B3B2B]">DELIVERY LOCATIONS</p>
          <h1 className="font-display text-2xl font-semibold text-[#111111] mt-1">Address Book</h1>
        </div>
        <Button onClick={() => setModalOpen(true)}>+ Add New Address</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <div key={addr.id} className="border border-[#D2CFC5] bg-white p-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="kicker text-[#1B3B2B]">{addr.label}</span>
              {addr.isDefault && <Badge tone="bronze">Default Shipping</Badge>}
            </div>
            <div className="text-sm text-[#4A4A48] space-y-0.5">
              <p className="font-medium text-[#111111]">{addr.recipient}</p>
              <p>{addr.phone}</p>
              <p>{addr.street}</p>
              <p>{addr.area}, {addr.city} {addr.postal}</p>
            </div>
            <div className="pt-2 border-t border-[#D2CFC5]">
              <button
                type="button"
                onClick={() => handleDelete(addr.id)}
                className="text-xs text-[#B71C1C] underline underline-offset-4"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Shipping Address">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Label (Home / Office)" value={label} onChange={(e) => setLabel(e.target.value)} required />
            <Input label="Recipient" value={recipient} onChange={(e) => setRecipient(e.target.value)} required />
          </div>
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          <div className="grid grid-cols-3 gap-3">
            <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} required />
            <Input label="Area" value={area} onChange={(e) => setArea(e.target.value)} required />
            <Input label="Postal" value={postal} onChange={(e) => setPostal(e.target.value)} required />
          </div>
          <Input label="Street Address" value={street} onChange={(e) => setStreet(e.target.value)} required />
          <label className="flex items-center gap-2 text-xs text-[#4A4A48]">
            <input type="checkbox" checked={isDefault} onChange={(e) => setIsDefault(e.target.checked)} />
            <span>Set as default shipping address</span>
          </label>
          <Button type="submit" className="w-full">Save Address</Button>
        </form>
      </Modal>
    </div>
  );
}
