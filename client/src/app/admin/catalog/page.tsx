'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DataTable } from '@/components/ui/Table';
import { ToastBanner, type ToastMessage } from '@/components/ui/Toast';

interface AdminCatalogResponse {
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    parentId?: string | null;
    sortOrder: number;
    isActive: boolean;
  }>;
  sizeCharts: Array<{ id: string; name: string; categoryHint?: string | null }>;
  pendingProducts: Array<{ id: string; title: string; vendor: { storeName: string }; category: { name: string } }>;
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
  attributes?: {
    fabricTags?: string[];
    colorSwatches?: Array<{ name: string; hex: string }>;
  };
}

export default function AdminCatalogPage() {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['admin-catalog'],
    queryFn: () => apiFetch<AdminCatalogResponse>('/admin/catalog'),
  });

  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catParentId, setCatParentId] = useState('');
  const [chartName, setChartName] = useState('');
  const [chartHint, setChartHint] = useState('');
  const [fabricInput, setFabricInput] = useState('');
  const [swatchName, setSwatchName] = useState('');
  const [swatchHex, setSwatchHex] = useState('#1B3B2B');
  const [modReason, setModReason] = useState<Record<string, string>>({});

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const fabricTags = data?.attributes?.fabricTags || [];
  const colorSwatches = data?.attributes?.colorSwatches || [];

  const handleAddCategory = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: catName,
          slug: catSlug,
          parentId: catParentId || undefined,
          sortOrder: (data?.categories?.length || 0) + 1,
        }),
      });
      setCatName('');
      setCatSlug('');
      setCatParentId('');
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
      notify('success', 'Category created');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create category');
    }
  };

  const updateCategory = async (id: string, patch: { isActive?: boolean; sortOrder?: number }) => {
    try {
      await apiFetch(`/admin/categories/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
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

  const saveAttributes = async (nextFabrics: string[], nextSwatches: Array<{ name: string; hex: string }>) => {
    try {
      await apiFetch('/admin/settings/fashion_attributes', {
        method: 'PATCH',
        body: JSON.stringify({ value: { fabricTags: nextFabrics, colorSwatches: nextSwatches } }),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
      notify('success', 'Global fashion attributes updated');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Attribute update failed');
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

  const catLookup = Object.fromEntries((data?.categories || []).map((c) => [c.id, c.name]));

  return (
    <div className="space-y-12">
      <div className="border-b border-[#D2CFC5] pb-5">
        <p className="kicker text-[#1B3B2B]">CATALOG GOVERNANCE</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111111] mt-1">
          Catalog, Categories &amp; Attributes
        </h1>
      </div>

      {/* S1 & S2: Hierarchical Category Tree & Global Attributes / Size Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#D2CFC5] bg-white p-6 space-y-5">
          <h2 className="kicker text-[#4A4A48]">01 / Category Tree Manager</h2>
          <form onSubmit={handleAddCategory} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input placeholder="Category Name" value={catName} onChange={(e) => setCatName(e.target.value)} required />
              <Input placeholder="slug" value={catSlug} onChange={(e) => setCatSlug(e.target.value)} required />
            </div>
            <div className="flex gap-3">
              <select
                value={catParentId}
                onChange={(e) => setCatParentId(e.target.value)}
                className="flex-1 min-h-[48px] border border-[#D2CFC5] bg-white px-3 text-[15px]"
              >
                <option value="">Top-Level Category</option>
                {(data?.categories || []).map((c) => (
                  <option key={c.id} value={c.id}>Parent: {c.name}</option>
                ))}
              </select>
              <Button type="submit">Add Category</Button>
            </div>
          </form>

          <div className="divide-y divide-[#D2CFC5] text-[15px]">
            {(data?.categories || []).map((c) => (
              <div key={c.id} className="py-3 flex items-center justify-between gap-2">
                <div>
                  <span className="font-medium">
                    {c.parentId && catLookup[c.parentId] ? `${catLookup[c.parentId]} / ` : ''}
                    {c.name}
                  </span>
                  <span className="ml-2 text-sm text-[#686865]">({c.slug})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Move ${c.name} up`}
                    onClick={() => updateCategory(c.id, { sortOrder: Math.max(0, c.sortOrder - 1) })}
                    className="h-9 w-9 border border-[#D2CFC5] flex items-center justify-center hover:border-[#1B3B2B] cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${c.name} down`}
                    onClick={() => updateCategory(c.id, { sortOrder: c.sortOrder + 1 })}
                    className="h-9 w-9 border border-[#D2CFC5] flex items-center justify-center hover:border-[#1B3B2B] cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <Button size="sm" variant="outline" onClick={() => updateCategory(c.id, { isActive: !c.isActive })}>
                    {c.isActive ? 'Active' : 'Inactive'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-[#D2CFC5] bg-white p-6 space-y-6">
          <h2 className="kicker text-[#4A4A48]">02 / Global Attributes &amp; Size Charts</h2>

          <div className="space-y-3">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#1B3B2B]">Size Chart Templates</p>
            <form onSubmit={handleAddSizeChart} className="flex flex-col sm:flex-row gap-3">
              <Input placeholder="Template Name" value={chartName} onChange={(e) => setChartName(e.target.value)} required />
              <Input placeholder="Category Hint" value={chartHint} onChange={(e) => setChartHint(e.target.value)} />
              <Button type="submit">Add</Button>
            </form>
            <div className="divide-y divide-[#D2CFC5] text-[15px]">
              {(data?.sizeCharts || []).map((sc) => (
                <div key={sc.id} className="py-2.5 flex justify-between">
                  <span className="font-medium">{sc.name}</span>
                  <span className="text-sm text-[#686865]">{sc.categoryHint}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#D2CFC5] pt-5 space-y-3">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#1B3B2B]">Fabric Tags Registry</p>
            <div className="flex gap-2">
              <Input placeholder="e.g. Raw Khadi" value={fabricInput} onChange={(e) => setFabricInput(e.target.value)} />
              <Button
                type="button"
                onClick={() => {
                  if (!fabricInput.trim()) return;
                  saveAttributes([...fabricTags, fabricInput.trim()], colorSwatches);
                  setFabricInput('');
                }}
              >
                Add Tag
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {fabricTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 border border-[#D2CFC5] bg-[#F5F4F0] px-3 py-1.5 text-[14px]"
                >
                  {tag}
                  <button
                    type="button"
                    aria-label={`Remove ${tag}`}
                    onClick={() => saveAttributes(fabricTags.filter((t) => t !== tag), colorSwatches)}
                    className="text-[#686865] hover:text-[#B71C1C] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="border-t border-[#D2CFC5] pt-5 space-y-3">
            <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#1B3B2B]">Color Swatch Registry</p>
            <div className="flex gap-2 items-center">
              <Input placeholder="Color Name" value={swatchName} onChange={(e) => setSwatchName(e.target.value)} />
              <input
                type="color"
                value={swatchHex}
                onChange={(e) => setSwatchHex(e.target.value)}
                aria-label="Color hex"
                className="h-12 w-14 border border-[#D2CFC5] p-1 bg-white cursor-pointer"
              />
              <Button
                type="button"
                onClick={() => {
                  if (!swatchName.trim()) return;
                  saveAttributes(fabricTags, [...colorSwatches, { name: swatchName.trim(), hex: swatchHex }]);
                  setSwatchName('');
                }}
              >
                Add Swatch
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {colorSwatches.map((sw) => (
                <span
                  key={`${sw.name}-${sw.hex}`}
                  className="inline-flex items-center gap-2 border border-[#D2CFC5] bg-[#F5F4F0] px-3 py-1.5 text-[14px]"
                >
                  <span className="h-3.5 w-3.5 rounded-full border border-[#D2CFC5]" style={{ backgroundColor: sw.hex }} />
                  {sw.name}
                  <button
                    type="button"
                    aria-label={`Remove ${sw.name}`}
                    onClick={() =>
                      saveAttributes(
                        fabricTags,
                        colorSwatches.filter((s) => s.name !== sw.name),
                      )
                    }
                    className="text-[#686865] hover:text-[#B71C1C] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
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

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
