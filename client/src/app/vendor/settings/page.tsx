'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import {
  AdminButton,
  AdminToast,
  ImageUploadField,
  PageHeader,
} from '@/components/admin/AdminUI';

interface VendorSettings {
  storeName?: string;
  slug?: string;
  bio?: string;
  logoUrl?: string;
  bannerUrl?: string;
  instagramUrl?: string;
  websiteUrl?: string;
  returnPolicy?: string;
  shippingRules?: {
    localRate?: number;
    nationwideRate?: number;
    freeThreshold?: number;
    dispatchSlaDays?: number;
  };
}

export default function VendorSettingsPage() {
  const queryClient = useQueryClient();
  const { data: vendor } = useQuery({
    queryKey: ['vendor-settings'],
    queryFn: () => apiFetch<VendorSettings>('/vendor/settings'),
  });

  const [bio, setBio] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [returnPolicy, setReturnPolicy] = useState('');
  const [localRate, setLocalRate] = useState('80');
  const [nationwideRate, setNationwideRate] = useState('150');
  const [freeThreshold, setFreeThreshold] = useState('3500');
  const [dispatchSlaDays, setDispatchSlaDays] = useState('2');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!vendor) return;
    setBio(vendor.bio || '');
    setLogoUrl(vendor.logoUrl || '');
    setBannerUrl(vendor.bannerUrl || '');
    setInstagramUrl(vendor.instagramUrl || '');
    setWebsiteUrl(vendor.websiteUrl || '');
    setReturnPolicy(vendor.returnPolicy || '');
    if (vendor.shippingRules) {
      setLocalRate(String(vendor.shippingRules.localRate ?? 80));
      setNationwideRate(String(vendor.shippingRules.nationwideRate ?? 150));
      setFreeThreshold(String(vendor.shippingRules.freeThreshold ?? 3500));
      setDispatchSlaDays(String(vendor.shippingRules.dispatchSlaDays ?? 2));
    }
  }, [vendor]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/vendor/settings', {
        method: 'PATCH',
        body: JSON.stringify({
          bio,
          logoUrl,
          bannerUrl,
          instagramUrl,
          websiteUrl,
          returnPolicy,
          shippingRules: {
            localRate: Number(localRate),
            nationwideRate: Number(nationwideRate),
            freeThreshold: Number(freeThreshold),
            dispatchSlaDays: Number(dispatchSlaDays),
          },
        }),
      });
      await queryClient.invalidateQueries({ queryKey: ['vendor-settings'] });
      await queryClient.invalidateQueries({ queryKey: ['vendor-settings-header'] });
      setToast({ id: String(Date.now()), tone: 'success', text: 'Store settings saved.' });
    } catch (err) {
      setToast({
        id: String(Date.now()),
        tone: 'error',
        text: err instanceof Error ? err.message : 'Failed to save settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <PageHeader
        title="Store Settings"
        description="Update your storefront bio, logo, banner, shipping charges, and return policy."
        actions={
          <AdminButton type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </AdminButton>
        }
      />

      {/* Brand Profile */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-5">
        <div>
          <h2 className="text-[16px] font-semibold text-[#111111]">Brand Profile</h2>
          <p className="text-[13px] text-[#62625E]">Shown on your public Nokshara storefront page.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <ImageUploadField label="Store Logo" value={logoUrl} onChange={setLogoUrl} />
          <ImageUploadField label="Store Cover Banner" value={bannerUrl} onChange={setBannerUrl} />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[13px] font-medium text-[#3F3F3C]">Brand Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell shoppers about your fabrics, craft, and Dhaka studio..."
            className="w-full rounded-lg border border-[#D9D8D2] bg-white p-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Instagram URL</label>
            <input
              type="text"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="https://instagram.com/yourbrand"
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Website URL</label>
            <input
              type="text"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://yourbrand.com"
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Shipping & Return Policy */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-5">
        <div>
          <h2 className="text-[16px] font-semibold text-[#111111]">Shipping &amp; Returns</h2>
          <p className="text-[13px] text-[#62625E]">Default delivery rates and buyer return rules for your orders.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Inside Dhaka (BDT)</label>
            <input
              type="number"
              min={0}
              value={localRate}
              onChange={(e) => setLocalRate(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] tabular-nums focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Nationwide (BDT)</label>
            <input
              type="number"
              min={0}
              value={nationwideRate}
              onChange={(e) => setNationwideRate(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] tabular-nums focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Free Shipping Over (BDT)</label>
            <input
              type="number"
              min={0}
              value={freeThreshold}
              onChange={(e) => setFreeThreshold(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] tabular-nums focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Dispatch Time (Days)</label>
            <input
              type="number"
              min={1}
              value={dispatchSlaDays}
              onChange={(e) => setDispatchSlaDays(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] tabular-nums focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[13px] font-medium text-[#3F3F3C]">Return Policy Notes</label>
          <textarea
            rows={3}
            value={returnPolicy}
            onChange={(e) => setReturnPolicy(e.target.value)}
            placeholder="Describe your return window, unworn tag policy, or size exchange terms..."
            className="w-full rounded-lg border border-[#D9D8D2] bg-white p-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
          />
        </div>
      </div>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </form>
  );
}
