'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DataTable } from '@/components/ui/Table';

interface AdminCatalogResponse {
  categories: Array<{ id: string; name: string; slug: string; parentId?: string | null }>;
  sizeCharts: Array<{ id: string; name: string; categoryHint?: string | null }>;
  pendingProducts: Array<{ id: string; title: string; vendor: { storeName: string }; category: { name: string } }>;
  campaigns: Array<{ id: string; type: string; title: string; isActive: boolean }>;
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
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerType, setBannerType] = useState('hero_slide');

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    await apiFetch('/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ name: catName, slug: catSlug }),
    });
    setCatName('');
    setCatSlug('');
    await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
  };

  const handleModerate = async (id: string, status: 'published' | 'archived') => {
    await apiFetch(`/admin/products/${id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
  };

  const handleAddCampaign = async (e: FormEvent) => {
    e.preventDefault();
    await apiFetch('/admin/campaigns', {
      method: 'POST',
      body: JSON.stringify({
        type: bannerType,
        title: bannerTitle,
        kicker: 'FEATURED EDIT',
        ctaLabel: 'Explore',
        ctaHref: '/shop',
        isActive: true,
      }),
    });
    setBannerTitle('');
    await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
  };

  const handleNomination = async (id: string, isApproved: boolean) => {
    await apiFetch(`/admin/flash-nominations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isApproved }),
    });
    await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-[#E7E5DF] pb-4">
        <p className="kicker text-[#8C6239]">MERCHANDISING &amp; CMS</p>
        <h1 className="font-display text-2xl font-semibold text-[#141416] mt-1">
          Catalog, Banners &amp; Campaigns
        </h1>
      </div>

      {/* S1 & S2: Category Tree & Size Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
          <h2 className="kicker text-[#52525B]">01 / Category Tree Manager</h2>
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <Input placeholder="Category Name" value={catName} onChange={(e) => setCatName(e.target.value)} required />
            <Input placeholder="slug" value={catSlug} onChange={(e) => setCatSlug(e.target.value)} required />
            <Button type="submit">Add</Button>
          </form>
          <div className="flex flex-wrap gap-2 pt-2">
            {(data?.categories || []).map((c) => (
              <Badge key={c.id} tone="neutral">{c.name} ({c.slug})</Badge>
            ))}
          </div>
        </div>

        <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
          <h2 className="kicker text-[#52525B]">02 / Global Size Charts</h2>
          <div className="divide-y divide-[#E7E5DF] text-sm">
            {(data?.sizeCharts || []).map((sc) => (
              <div key={sc.id} className="py-2.5 flex justify-between">
                <span className="font-medium">{sc.name}</span>
                <span className="text-xs text-[#71717A]">{sc.categoryHint}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* S3: Product Moderation Queue */}
      <section className="space-y-3">
        <h2 className="kicker text-[#52525B]">03 / Product Moderation Queue</h2>
        <DataTable headers={['Product', 'Vendor', 'Category', 'Action']}>
          {(data?.pendingProducts || []).map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-3 font-medium">{p.title}</td>
              <td className="px-4 py-3 text-xs">{p.vendor.storeName}</td>
              <td className="px-4 py-3 text-xs">{p.category.name}</td>
              <td className="px-4 py-3 flex gap-2">
                <Button size="sm" onClick={() => handleModerate(p.id, 'published')}>Approve</Button>
                <Button size="sm" variant="danger" onClick={() => handleModerate(p.id, 'archived')}>Reject</Button>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>

      {/* S4: Homepage CMS & Flash Sale Nominations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
          <h2 className="kicker text-[#52525B]">04 / Homepage CMS Banners</h2>
          <form onSubmit={handleAddCampaign} className="space-y-3">
            <select value={bannerType} onChange={(e) => setBannerType(e.target.value)} className="h-10 w-full border border-[#E7E5DF] px-3 text-sm">
              <option value="hero_slide">Hero Slide</option>
              <option value="side_promo">Side Promo</option>
              <option value="lookbook_banner">Lookbook Banner</option>
              <option value="flash_sale">Flash Sale</option>
            </select>
            <div className="flex gap-2">
              <Input placeholder="Campaign Headline" value={bannerTitle} onChange={(e) => setBannerTitle(e.target.value)} required />
              <Button type="submit">Publish</Button>
            </div>
          </form>
          <div className="divide-y divide-[#E7E5DF] text-xs">
            {(data?.campaigns || []).map((c) => (
              <div key={c.id} className="py-2 flex justify-between">
                <span className="font-medium">{c.title}</span>
                <Badge tone="bronze">{c.type}</Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
          <h2 className="kicker text-[#52525B]">Flash-Sale Nominations</h2>
          <div className="divide-y divide-[#E7E5DF] text-xs">
            {(data?.nominations || []).map((n) => (
              <div key={n.id} className="py-2.5 flex items-center justify-between gap-2">
                <span>{n.product.title} ({n.vendor.storeName}) -{n.discountPct}%</span>
                <Button size="sm" variant="outline" onClick={() => handleNomination(n.id, !n.isApproved)}>
                  {n.isApproved ? 'Revoke' : 'Approve'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
