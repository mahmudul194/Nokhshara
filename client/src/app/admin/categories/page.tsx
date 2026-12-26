'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Plus } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  AdminButton,
  AdminToast,
  PageHeader,
  StatusPill,
  TabBar,
} from '@/components/admin/AdminUI';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  sortOrder: number;
  isActive: boolean;
}

interface SizeChartItem {
  id: string;
  name: string;
  categoryHint?: string | null;
}

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('categories');
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');
  const [chartName, setChartName] = useState('');
  const [chartHint, setChartHint] = useState('');
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const { data } = useQuery({
    queryKey: ['admin-catalog-cats'],
    queryFn: () => apiFetch<{ categories: CategoryItem[]; sizeCharts: SizeChartItem[] }>('/admin/catalog'),
  });

  const addCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    try {
      await apiFetch('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), slug, parentId: parentId || undefined }),
      });
      setName('');
      setParentId('');
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog-cats'] });
      notify('success', 'Category created');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create category');
    }
  };

  const updateCat = async (id: string, patch: Partial<CategoryItem>) => {
    try {
      await apiFetch(`/admin/categories/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog-cats'] });
      notify('success', 'Category updated');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed');
    }
  };

  const addChart = async (e: FormEvent) => {
    e.preventDefault();
    if (!chartName.trim()) return;
    try {
      await apiFetch('/admin/size-charts', {
        method: 'POST',
        body: JSON.stringify({
          name: chartName.trim(),
          categoryHint: chartHint.trim() || undefined,
          measurements: [
            { size: 'S', chestCm: 98, lengthCm: 70 },
            { size: 'M', chestCm: 104, lengthCm: 72 },
            { size: 'L', chestCm: 110, lengthCm: 74 },
            { size: 'XL', chestCm: 116, lengthCm: 76 },
          ],
        }),
      });
      setChartName('');
      setChartHint('');
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog-cats'] });
      notify('success', 'Size chart created');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create size chart');
    }
  };

  const categories = data?.categories ?? [];
  const topLevel = categories.filter((c) => !c.parentId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories & Sizes"
        description="Organize your clothing departments, subcategories, and reusable size guides."
      />

      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'categories', label: 'Categories', count: categories.length },
          { id: 'sizes', label: 'Size Guides', count: data?.sizeCharts?.length ?? 0 },
        ]}
      />

      {tab === 'categories' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={addCategory} className="lg:col-span-4 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4 h-fit">
            <h2 className="text-[16px] font-semibold text-[#111111]">Add Category</h2>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Linen Shirts"
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Parent Category (optional)</label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px] bg-white"
              >
                <option value="">None (top-level)</option>
                {topLevel.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <AdminButton type="submit" className="w-full">
              <Plus className="h-4 w-4" />
              Create Category
            </AdminButton>
          </form>

          <div className="lg:col-span-8 rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
                <tr>
                  <th className="px-6 py-3">Category</th>
                  <th className="px-6 py-3">Slug</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Order / Toggle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE5]">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-6 py-3.5 font-medium text-[#111111]">
                      {cat.parentId ? <span className="text-[#9A9A94] mr-2">└</span> : null}
                      {cat.name}
                    </td>
                    <td className="px-6 py-3.5 text-[#62625E] text-[13px]">{cat.slug}</td>
                    <td className="px-6 py-3.5">
                      <StatusPill status={cat.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <AdminButton
                          variant="ghost"
                          size="sm"
                          onClick={() => updateCat(cat.id, { sortOrder: Math.max(0, cat.sortOrder - 1) })}
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </AdminButton>
                        <AdminButton
                          variant="ghost"
                          size="sm"
                          onClick={() => updateCat(cat.id, { sortOrder: cat.sortOrder + 1 })}
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </AdminButton>
                        <AdminButton
                          variant="secondary"
                          size="sm"
                          onClick={() => updateCat(cat.id, { isActive: !cat.isActive })}
                        >
                          {cat.isActive ? 'Disable' : 'Enable'}
                        </AdminButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={addChart} className="lg:col-span-4 rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4 h-fit">
            <h2 className="text-[16px] font-semibold text-[#111111]">Add Size Guide</h2>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Guide Name</label>
              <input
                required
                value={chartName}
                onChange={(e) => setChartName(e.target.value)}
                placeholder="e.g. Tailored Outerwear"
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Applies To</label>
              <input
                value={chartHint}
                onChange={(e) => setChartHint(e.target.value)}
                placeholder="e.g. Jackets, Blazers"
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <AdminButton type="submit" className="w-full">
              Create Size Guide
            </AdminButton>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 h-fit">
            {(data?.sizeCharts ?? []).map((sc) => (
              <div key={sc.id} className="rounded-xl border border-[#E6E5E0] bg-white p-5 space-y-1">
                <p className="text-[15px] font-semibold text-[#111111]">{sc.name}</p>
                <p className="text-[13px] text-[#62625E]">{sc.categoryHint || 'General sizing'}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
