'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { apiFetch, getApiBase } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/Table';
import { Price } from '@/components/ui/Price';

interface VendorProduct {
  id: string;
  title: string;
  slug: string;
  basePrice: string;
  status: string;
  category: { name: string };
  variants: Array<{ stockQty: number }>;
}

export default function VendorProductsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  const { data: products = [] } = useQuery({
    queryKey: ['vendor-products', status, q],
    queryFn: () =>
      apiFetch<VendorProduct[]>(`/vendor/products?status=${status}&q=${encodeURIComponent(q)}`),
  });

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleBulk = async (action: 'publish' | 'unpublish' | 'archive') => {
    if (selected.length === 0) return;
    await apiFetch('/vendor/products/bulk', {
      method: 'POST',
      body: JSON.stringify({ productIds: selected, action }),
    });
    setSelected([]);
    await queryClient.invalidateQueries({ queryKey: ['vendor-products'] });
  };

  return (
    <div className="space-y-6">
      {/* S1: Filter Bar + CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D2CFC5] pb-4">
        <div>
          <p className="kicker text-[#1B3B2B]">CATALOG MANAGEMENT</p>
          <h1 className="font-display text-2xl font-semibold text-[#111111] mt-1">Products</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search title..."
            className="h-10 border border-[#D2CFC5] bg-white px-3 text-sm"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 border border-[#D2CFC5] bg-white px-3 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending Approval</option>
            <option value="archived">Archived</option>
          </select>
          <Link
            href="/vendor/products/new"
            className="inline-flex h-10 items-center bg-[#111111] px-5 text-sm font-medium text-white"
          >
            + Add Apparel Product
          </Link>
        </div>
      </div>

      {/* S2: Bulk Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D2CFC5] bg-white px-4 py-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-[#4A4A48] tabular-nums">{selected.length} selected</span>
          <Button size="sm" variant="outline" onClick={() => handleBulk('publish')} disabled={!selected.length}>
            Publish
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleBulk('unpublish')} disabled={!selected.length}>
            Unpublish
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleBulk('archive')} disabled={!selected.length}>
            Archive
          </Button>
        </div>
        <a
          href={`${getApiBase()}/vendor/products/export`}
          className="text-xs font-medium text-[#111111] underline underline-offset-4"
        >
          Export CSV
        </a>
      </div>

      {/* S3: Dense Product Table */}
      <DataTable headers={['', 'Title', 'Category', 'Base Price', 'Stock Sum', 'Status', 'Action']}>
        {products.map((p) => {
          const stockSum = p.variants.reduce((s, v) => s + v.stockQty, 0);
          return (
            <tr key={p.id}>
              <td className="px-4 py-3">
                <input
                  type="checkbox"
                  checked={selected.includes(p.id)}
                  onChange={() => toggleSelect(p.id)}
                  className="accent-[#111111]"
                />
              </td>
              <td className="px-4 py-3 font-medium text-[#111111]">{p.title}</td>
              <td className="px-4 py-3 text-[#4A4A48]">{p.category.name}</td>
              <td className="px-4 py-3"><Price amount={p.basePrice} /></td>
              <td className="px-4 py-3 tabular-nums">{stockSum}</td>
              <td className="px-4 py-3">
                <Badge tone={p.status === 'published' ? 'sage' : p.status === 'draft' ? 'neutral' : 'amber'}>
                  {p.status}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <Link href={`/vendor/products/${p.id}`} className="text-xs underline">
                  Edit Matrix
                </Link>
              </td>
            </tr>
          );
        })}
      </DataTable>
    </div>
  );
}
