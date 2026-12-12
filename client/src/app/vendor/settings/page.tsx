'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function VendorSettingsPage() {
  const { data: vendor } = useQuery({
    queryKey: ['vendor-settings'],
    queryFn: () =>
      apiFetch<{
        bio?: string;
        instagramUrl?: string;
        websiteUrl?: string;
        returnPolicy?: string;
        shippingRules?: { localRate?: number; nationwideRate?: number; freeThreshold?: number; dispatchSlaDays?: number };
      }>('/vendor/settings'),
  });

  const [bio, setBio] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [returnPolicy, setReturnPolicy] = useState('');
  const [localRate, setLocalRate] = useState('80');
  const [nationwideRate, setNationwideRate] = useState('150');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (vendor) {
      setBio(vendor.bio || '');
      setInstagramUrl(vendor.instagramUrl || '');
      setReturnPolicy(vendor.returnPolicy || '');
      if (vendor.shippingRules) {
        setLocalRate(String(vendor.shippingRules.localRate ?? 80));
        setNationwideRate(String(vendor.shippingRules.nationwideRate ?? 150));
      }
    }
  }, [vendor]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaved(false);
    await apiFetch('/vendor/settings', {
      method: 'PATCH',
      body: JSON.stringify({
        bio,
        instagramUrl,
        returnPolicy,
        shippingRules: {
          localRate: Number(localRate),
          nationwideRate: Number(nationwideRate),
          freeThreshold: 3500,
          dispatchSlaDays: 2,
        },
      }),
    });
    setSaved(true);
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-3xl">
      <div className="border-b border-[#D2CFC5] pb-4 flex items-center justify-between">
        <div>
          <p className="kicker text-[#1B3B2B]">STORE CONFIGURATION</p>
          <h1 className="font-display text-2xl font-semibold text-[#111111] mt-1">Store Settings</h1>
        </div>
        <Button type="submit">Save Settings</Button>
      </div>

      {saved && <div className="border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-xs text-[#1B5E20]">Store settings saved.</div>}

      <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#4A4A48]">01 / Brand Identity</h2>
        <div className="space-y-1.5">
          <label className="kicker text-[#4A4A48]">Brand Bio</label>
          <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full border border-[#D2CFC5] p-3 text-sm" />
        </div>
        <Input label="Instagram URL" value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)} />
      </div>

      <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#4A4A48]">02 / Shipping &amp; Return Rules</h2>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Local Delivery Rate (BDT)" type="number" value={localRate} onChange={(e) => setLocalRate(e.target.value)} />
          <Input label="Nationwide Rate (BDT)" type="number" value={nationwideRate} onChange={(e) => setNationwideRate(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <label className="kicker text-[#4A4A48]">Store Return Policy Notes</label>
          <textarea rows={3} value={returnPolicy} onChange={(e) => setReturnPolicy(e.target.value)} className="w-full border border-[#D2CFC5] p-3 text-sm" />
        </div>
      </div>
    </form>
  );
}
