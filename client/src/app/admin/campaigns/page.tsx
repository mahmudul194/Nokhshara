'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ToastBanner, type ToastMessage } from '@/components/ui/Toast';

interface AdminCatalogCmsResponse {
  campaigns: Array<{
    id: string;
    type: string;
    title: string;
    imageUrl?: string | null;
    startsAt?: string | null;
    endsAt?: string | null;
    isActive: boolean;
  }>;
  nominations: Array<{
    id: string;
    discountPct: number;
    isApproved: boolean;
    product: { title: string };
    vendor: { storeName: string };
  }>;
}

export default function AdminCampaignsPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['admin-catalog'],
    queryFn: () => apiFetch<AdminCatalogCmsResponse>('/admin/catalog'),
  });

  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerType, setBannerType] = useState('hero_slide');
  const [bannerImg, setBannerImg] = useState('/images/banners/hero-main.webp');
  const [flashStart, setFlashStart] = useState('');
  const [flashEnd, setFlashEnd] = useState('');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const handleBannerUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await apiFetch<{ url: string }>('/media/upload', { method: 'POST', body: form });
      setBannerImg(res.url);
      notify('success', 'Banner image uploaded');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Upload failed');
    }
  };

  const handleAddCampaign = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/campaigns', {
        method: 'POST',
        body: JSON.stringify({
          type: bannerType,
          title: bannerTitle,
          kicker: 'FEATURED EDIT',
          imageUrl: bannerImg,
          ctaLabel: 'Explore',
          ctaHref: '/shop',
          startsAt: flashStart || undefined,
          endsAt: flashEnd || undefined,
          isActive: true,
        }),
      });
      setBannerTitle('');
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
      notify('success', 'Campaign published to homepage');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Campaign publish failed');
    }
  };

  const handleToggleCampaign = async (c: AdminCatalogCmsResponse['campaigns'][number]) => {
    try {
      await apiFetch(`/admin/campaigns/${c.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          type: c.type,
          title: c.title,
          imageUrl: c.imageUrl,
          isActive: !c.isActive,
        }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
      notify('success', `Campaign ${c.isActive ? 'paused' : 'activated'}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Toggle failed');
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    try {
      await apiFetch(`/admin/campaigns/${id}`, { method: 'DELETE' });
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
      notify('success', 'Campaign removed');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleNomination = async (id: string, isApproved: boolean) => {
    try {
      await apiFetch(`/admin/flash-nominations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isApproved }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
      notify('success', isApproved ? 'Flash-sale item approved' : 'Flash-sale item revoked');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed');
    }
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-[#D2CFC5] pb-5">
        <p className="kicker text-[#1B3B2B]">STOREFRONT CMS</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111111] mt-1">
          Banners, Lookbooks &amp; Flash Sales
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-5">
          <h2 className="kicker text-[#4A4A48]">01 / Publish Homepage Banner or Flash Sale</h2>
          <form onSubmit={handleAddCampaign} className="space-y-4">
            <select
              value={bannerType}
              onChange={(e) => setBannerType(e.target.value)}
              className="min-h-[48px] w-full border border-[#D2CFC5] px-3 text-base"
            >
              <option value="hero_slide">Hero Slide</option>
              <option value="side_promo">Side Promo</option>
              <option value="lookbook_banner">Lookbook Banner</option>
              <option value="flash_sale">Flash Sale</option>
            </select>
            <Input
              placeholder="Campaign Headline"
              value={bannerTitle}
              onChange={(e) => setBannerTitle(e.target.value)}
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Start Time"
                type="datetime-local"
                value={flashStart}
                onChange={(e) => setFlashStart(e.target.value)}
              />
              <Input
                label="End Time"
                type="datetime-local"
                value={flashEnd}
                onChange={(e) => setFlashEnd(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-3">
              <Input
                label="Banner Image Path / URL"
                value={bannerImg}
                onChange={(e) => setBannerImg(e.target.value)}
              />
              <label className="mt-7 inline-flex min-h-[48px] cursor-pointer items-center border border-[#D2CFC5] px-4 text-sm font-medium">
                Upload
                <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
              </label>
            </div>
            <Button type="submit" className="w-full">Publish Campaign</Button>
          </form>
        </div>

        <div className="border border-[#D2CFC5] bg-white p-6 space-y-5">
          <h2 className="kicker text-[#4A4A48]">02 / Active Homepage Slots</h2>
          <div className="divide-y divide-[#D2CFC5] text-sm">
            {(data?.campaigns || []).map((c) => (
              <div key={c.id} className="py-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-[#111111] text-[15px]">{c.title}</p>
                  <div className="flex gap-2 mt-1">
                    <Badge tone="pine">{c.type}</Badge>
                    <Badge tone={c.isActive ? 'success' : 'neutral'}>
                      {c.isActive ? 'Active' : 'Paused'}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleToggleCampaign(c)}>
                    {c.isActive ? 'Pause' : 'Activate'}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDeleteCampaign(c.id)}>
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="border border-[#D2CFC5] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#4A4A48]">03 / Vendor Flash-Sale Nominations</h2>
        <div className="divide-y divide-[#D2CFC5] text-[15px]">
          {(data?.nominations || []).length === 0 ? (
            <p className="py-6 text-[#686865]">No flash-sale nominations queued.</p>
          ) : (
            (data?.nominations || []).map((n) => (
              <div key={n.id} className="py-3.5 flex items-center justify-between gap-3">
                <span>
                  {n.product.title} ({n.vendor.storeName}) &bull; -{n.discountPct}%
                </span>
                <Button size="sm" variant="outline" onClick={() => handleNomination(n.id, !n.isApproved)}>
                  {n.isApproved ? 'Revoke' : 'Approve'}
                </Button>
              </div>
            ))
          )}
        </div>
      </section>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
