'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DataTable } from '@/components/ui/Table';
import { ToastBanner, type ToastMessage } from '@/components/ui/Toast';

interface AdminCatalogResponse {
  categories: Array<{ id: string; name: string; slug: string; sortOrder: number; isActive: boolean }>;
  sizeCharts: Array<{ id: string; name: string; categoryHint?: string | null }>;
  pendingProducts: Array<{ id: string; title: string; vendor: { storeName: string }; category: { name: string } }>;
  campaigns: Array<{ id: string; type: string; title: string; imageUrl?: string | null; startsAt?: string | null; endsAt?: string | null; isActive: boolean }>;
  nominations: Array<{ id: string; discountPct: number; isApproved: boolean; product: { title: string }; vendor: { storeName: string } }>;
}

export default function AdminCatalogPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['admin-catalog'],
    queryFn: () => apiFetch<AdminCatalogResponse>('/admin/catalog'),
  });

  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [chartName, setChartName] = useState('');
  const [chartHint, setChartHint] = useState('');
  const [modReason, setModReason] = useState<Record<string, string>>({});

  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerType, setBannerType] = useState('hero_slide');
  const [bannerImg, setBannerImg] = useState('/images/banners/hero-1.webp');
  const [flashStart, setFlashStart] = useState('');
  const [flashEnd, setFlashEnd] = useState('');

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: catName, slug: catSlug }),
      });
      setCatName('');
      setCatSlug('');
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
      notify('success', 'Category created');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create category');
    }
  };

  const toggleCategoryActive = async (id: string, isActive: boolean) => {
    try {
      await apiFetch(`/admin/categories/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !isActive }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
      notify('success', 'Category updated');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update category');
    }
  };

  const handleAddSizeChart = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/size-charts', {
        method: 'POST',
        body: JSON.stringify({ name: chartName, categoryHint: chartHint }),
      });
      setChartName('');
      setChartHint('');
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
      notify('success', 'Size chart added');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create size chart');
    }
  };

  const handleModerate = async (id: string, status: 'published' | 'archived') => {
    try {
      await apiFetch(`/admin/products/${id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reason: modReason[id] || undefined }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
      notify('success', `Product ${status === 'published' ? 'approved' : 'rejected'}`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Moderation failed');
    }
  };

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
    <div className="space-y-12">
      <div className="border-b border-[#D2CFC5] pb-5">
        <p className="kicker text-[#1B3B2B]">MERCHANDISING &amp; CMS</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111111] mt-1">
          Catalog, Banners &amp; Campaigns
        </h1>
      </div>

      {/* S1 & S2: Category Tree & Size Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-5">
          <h2 className="kicker text-[#4A4A48]">01 / Category Tree Manager</h2>
          <form onSubmit={handleAddCategory} className="flex flex-col sm:flex-row gap-3">
            <Input placeholder="Category Name" value={catName} onChange={(e) => setCatName(e.target.value)} required />
            <Input placeholder="slug" value={catSlug} onChange={(e) => setCatSlug(e.target.value)} required />
            <Button type="submit">Add</Button>
          </form>
          <div className="divide-y divide-[#D2CFC5] text-[15px]">
            {(data?.categories || []).map((c) => (
              <div key={c.id} className="py-3 flex items-center justify-between">
                <span>{c.name} <span className="text-sm text-[#686865]">({c.slug})</span></span>
                <Button size="sm" variant="outline" onClick={() => toggleCategoryActive(c.id, c.isActive)}>
                  {c.isActive ? 'Active' : 'Inactive'}
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-[#D2CFC5] bg-white p-6 space-y-5">
          <h2 className="kicker text-[#4A4A48]">02 / Global Size Charts</h2>
          <form onSubmit={handleAddSizeChart} className="flex flex-col sm:flex-row gap-3">
            <Input placeholder="Template Name" value={chartName} onChange={(e) => setChartName(e.target.value)} required />
            <Input placeholder="Category Hint" value={chartHint} onChange={(e) => setChartHint(e.target.value)} />
            <Button type="submit">Add</Button>
          </form>
          <div className="divide-y divide-[#D2CFC5] text-[15px]">
            {(data?.sizeCharts || []).map((sc) => (
              <div key={sc.id} className="py-3 flex justify-between">
                <span className="font-medium">{sc.name}</span>
                <span className="text-sm text-[#686865]">{sc.categoryHint}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* S3: Product Moderation Queue */}
      <section className="space-y-4">
        <h2 className="kicker text-[#4A4A48]">03 / Product Moderation Queue</h2>
        <DataTable headers={['Product', 'Vendor', 'Category', 'Moderation Note', 'Action']}>
          {(data?.pendingProducts || []).map((p) => (
            <tr key={p.id}>
              <td className="font-medium">{p.title}</td>
              <td>{p.vendor.storeName}</td>
              <td>{p.category.name}</td>
              <td>
                <input
                  type="text"
                  placeholder="Optional reason..."
                  value={modReason[p.id] ?? ''}
                  onChange={(e) => setModReason({ ...modReason, [p.id]: e.target.value })}
                  className="min-h-[44px] border border-[#D2CFC5] px-3 text-[15px]"
                />
              </td>
              <td>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleModerate(p.id, 'published')}>Approve</Button>
                  <Button size="sm" variant="danger" onClick={() => handleModerate(p.id, 'archived')}>Reject</Button>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>

      {/* S4: Homepage CMS & Flash Sale Scheduler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-5">
          <h2 className="kicker text-[#4A4A48]">04 / Homepage CMS &amp; Flash Sale Scheduler</h2>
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
            <Input placeholder="Campaign Headline" value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} required />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Start Time" type="datetime-local" value={flashStart} onChange={(e) => setFlashStart(e.target.value)} />
              <Input label="End Time" type="datetime-local" value={flashEnd} onChange={(e) => setFlashEnd(e.target.value)} />
            </div>
            <div className="flex items-center gap-3">
              <Input label="Banner Image Path / URL" value={bannerImg} onChange={(e) => setBannerImg(e.target.value)} />
              <label className="mt-7 inline-flex min-h-[48px] cursor-pointer items-center border border-[#D2CFC5] px-4 text-sm font-medium">
                Upload
                <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
              </label>
            </div>
            <Button type="submit" className="w-full">Publish Campaign</Button>
          </form>

          <div className="divide-y divide-[#D2CFC5] text-sm">
            {(data?.campaigns || []).map((c) => (
              <div key={c.id} className="py-3 flex items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-[#111111]">{c.title}</p>
                  <Badge tone="bronze">{c.type}</Badge>
                </div>
                <Button size="sm" variant="outline" onClick={() => handleDeleteCampaign(c.id)}>
                  Delete
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
          <h2 className="kicker text-[#4A4A48]">Flash-Sale Nominations</h2>
          <div className="divide-y divide-[#D2CFC5] text-[15px]">
            {(data?.nominations || []).map((n) => (
              <div key={n.id} className="py-3.5 flex items-center justify-between gap-3">
                <span>{n.product.title} ({n.vendor.storeName}) -{n.discountPct}%</span>
                <Button size="sm" variant="outline" onClick={() => handleNomination(n.id, !n.isApproved)}>
                  {n.isApproved ? 'Revoke' : 'Approve'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
