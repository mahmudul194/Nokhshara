'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Download, Package, Plus, Search } from 'lucide-react';
import { apiFetch, getApiBase } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import {
  AdminButton,
  AdminToast,
  PageHeader,
  StatusPill,
  TabBar,
} from '@/components/admin/AdminUI';

interface VendorProduct {
  id: string;
  title: string;
  slug: string;
  basePrice: string;
  status: string;
  category: { name: string };
  images?: Array<{ url: string }>;
  variants: Array<{ stockQty: number }>;
}

export default function VendorProductsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['vendor-products', status, q],
    queryFn: () =>
      apiFetch<VendorProduct[]>(`/vendor/products?status=${status}&q=${encodeURIComponent(q)}`),
  });

  const allSelected = products.length > 0 && selected.length === products.length;

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAll = () => {
    setSelected(allSelected ? [] : products.map((p) => p.id));
  };

  const handleBulk = async (action: 'publish' | 'unpublish' | 'archive') => {
    if (selected.length === 0) return;
    try {
      await apiFetch('/vendor/products/bulk', {
        method: 'POST',
        body: JSON.stringify({ productIds: selected, action }),
      });
      setToast({
        id: String(Date.now()),
        tone: 'success',
        text: `Updated ${selected.length} product(s).`,
      });
      setSelected([]);
      await queryClient.invalidateQueries({ queryKey: ['vendor-products'] });
      await queryClient.invalidateQueries({ queryKey: ['vendor-overview-badge'] });
    } catch (err) {
      setToast({
        id: String(Date.now()),
        tone: 'error',
        text: err instanceof Error ? err.message : 'Bulk action failed.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage your clothing catalog, photos, sizes, prices, and stock levels."
        actions={
          <>
            <a
              href={`${getApiBase()}/vendor/products/export`}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D9D8D2] bg-white px-4 text-[14px] font-medium text-[#111111] hover:bg-[#F7F7F5]"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </a>
            <Link
              href="/vendor/products/new"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#1B3B2B] px-4 text-[14px] font-medium text-white hover:bg-[#142D20]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Product</span>
            </Link>
          </>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <TabBar
          active={status}
          onChange={(id) => {
            setStatus(id);
            setSelected([]);
          }}
          tabs={[
            { id: 'all', label: 'All' },
            { id: 'published', label: 'Live' },
            { id: 'pending', label: 'In Review' },
            { id: 'draft', label: 'Drafts' },
            { id: 'archived', label: 'Archived' },
          ]}
        />

        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="h-4 w-4 text-[#7A7A75] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by product title..."
            className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white pl-9 pr-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
          />
        </div>
      </div>

      {/* Contextual Bulk Action Bar */}
      {selected.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1B3B2B]/30 bg-[#ECFDF3] px-4 py-3">
          <p className="text-[14px] font-medium text-[#166534] tabular-nums">
            {selected.length} product{selected.length === 1 ? '' : 's'} selected
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <AdminButton size="sm" onClick={() => handleBulk('publish')}>
              Publish
            </AdminButton>
            <AdminButton size="sm" variant="secondary" onClick={() => handleBulk('unpublish')}>
              Move to Draft
            </AdminButton>
            <AdminButton size="sm" variant="danger" onClick={() => handleBulk('archive')}>
              Archive
            </AdminButton>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#FAFAF8] text-[12px] font-semibold uppercase tracking-[0.04em] text-[#62625E] border-b border-[#E6E5E0]">
              <tr>
                <th className="w-12 px-5 py-3.5">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    aria-label="Select all products"
                    className="h-4 w-4 rounded accent-[#1B3B2B]"
                  />
                </th>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEDE8]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#62625E]">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[#62625E]">
                    No products match your filter.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const stockSum = p.variants.reduce((s, v) => s + v.stockQty, 0);
                  const thumb = p.images?.[0]?.url;
                  const stockTone =
                    stockSum === 0
                      ? 'bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]'
                      : stockSum <= 10
                        ? 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
                        : 'bg-[#ECFDF3] text-[#166534] border-[#BBF7D0]';
                  return (
                    <tr key={p.id} className="h-16 hover:bg-[#FAFAF8]">
                      <td className="px-5 py-3">
                        <input
                          type="checkbox"
                          checked={selected.includes(p.id)}
                          onChange={() => toggleSelect(p.id)}
                          aria-label={`Select ${p.title}`}
                          className="h-4 w-4 rounded accent-[#1B3B2B]"
                        />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="h-12 w-10 shrink-0 overflow-hidden rounded-md border border-[#E6E5E0] bg-[#F4F3EE] flex items-center justify-center">
                            {thumb ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={thumb} alt={p.title} className="h-full w-full object-cover" />
                            ) : (
                              <Package className="h-4 w-4 text-[#9A9A94]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-[#111111] truncate">{p.title}</p>
                            <p className="text-[12px] text-[#7A7A75] truncate">
                              {p.variants.length} variant{p.variants.length === 1 ? '' : 's'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-[#52524E] whitespace-nowrap">{p.category.name}</td>
                      <td className="px-5 py-3 font-medium tabular-nums whitespace-nowrap">
                        <Price amount={p.basePrice} />
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-medium tabular-nums ${stockTone}`}>
                          {stockSum === 0 ? 'Out of stock' : `${stockSum} in stock`}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <StatusPill status={p.status} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          href={`/vendor/products/${p.id}`}
                          className="inline-flex h-9 items-center rounded-lg border border-[#D9D8D2] bg-white px-3 text-[13px] font-medium text-[#111111] hover:bg-[#F7F7F5]"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
