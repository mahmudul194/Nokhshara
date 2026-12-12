'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Pencil, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Price } from '@/components/ui/Price';
import { DataTable } from '@/components/ui/Table';
import { ToastBanner, type ToastMessage } from '@/components/ui/Toast';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  sortOrder: number;
  isActive: boolean;
}

interface CatalogProductItem {
  id: string;
  title: string;
  basePrice: string;
  status: 'draft' | 'pending' | 'published' | 'archived';
  isFeatured: boolean;
  vendor: { storeName: string };
  category: { id: string; name: string };
}

interface AdminCatalogResponse {
  categories: CategoryItem[];
  sizeCharts: Array<{ id: string; name: string; categoryHint?: string | null }>;
  pendingProducts: Array<{ id: string; title: string; vendor: { storeName: string }; category: { name: string } }>;
  products: CatalogProductItem[];
  productsPagination: { page: number; total: number; totalPages: number };
  vendors?: Array<{ id: string; storeName: string }>;
  attributes?: {
    fabricTags?: string[];
    colorSwatches?: Array<{ name: string; hex: string }>;
  };
}

export default function AdminCatalogPage() {
  const queryClient = useQueryClient();
  const [prodQ, setProdQ] = useState('');
  const [prodStatus, setProdStatus] = useState('all');
  const [prodPage, setProdPage] = useState(1);

  const { data } = useQuery({
    queryKey: ['admin-catalog', prodQ, prodStatus, prodPage],
    queryFn: () =>
      apiFetch<AdminCatalogResponse>(
        `/admin/catalog?q=${encodeURIComponent(prodQ)}&status=${prodStatus}&page=${prodPage}`,
      ),
  });

  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catParentId, setCatParentId] = useState('');
  const [editCat, setEditCat] = useState<CategoryItem | null>(null);
  const [editProd, setEditProd] = useState<CatalogProductItem | null>(null);
  const [createProdOpen, setCreateProdOpen] = useState(false);
  const [newProdTitle, setNewProdTitle] = useState('');
  const [newProdVendorId, setNewProdVendorId] = useState('house');
  const [newProdCategoryId, setNewProdCategoryId] = useState('');
  const [newProdGender, setNewProdGender] = useState('Women');
  const [newProdBasePrice, setNewProdBasePrice] = useState('');
  const [newProdSalePrice, setNewProdSalePrice] = useState('');
  const [newProdFabric, setNewProdFabric] = useState('100% Organic Linen');
  const [newProdImageUrl, setNewProdImageUrl] = useState('/images/products/shirt-1.webp');
  const [newProdSizes, setNewProdSizes] = useState('S,M,L,XL');
  const [newProdColorName, setNewProdColorName] = useState('Alabaster');
  const [newProdStock, setNewProdStock] = useState('15');
  const [newProdFeatured, setNewProdFeatured] = useState(false);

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

  const updateCategory = async (
    id: string,
    patch: { name?: string; slug?: string; parentId?: string | null; isActive?: boolean; sortOrder?: number },
  ) => {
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

  const handleSaveEditCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!editCat) return;
    await updateCategory(editCat.id, {
      name: editCat.name,
      slug: editCat.slug,
      parentId: editCat.parentId || null,
      isActive: editCat.isActive,
    });
    setEditCat(null);
  };

  const handleSaveEditProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!editProd) return;
    try {
      await apiFetch(`/admin/products/${editProd.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editProd.title,
          basePrice: Number(editProd.basePrice),
          categoryId: editProd.category.id,
          status: editProd.status,
          isFeatured: editProd.isFeatured,
        }),
      });
      setEditProd(null);
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
      notify('success', 'Product catalog entry updated');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update product');
    }
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    const catId = newProdCategoryId || data?.categories?.[0]?.id;
    if (!catId) {
      notify('error', 'Create at least one category before adding a product');
      return;
    }
    try {
      await apiFetch('/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          title: newProdTitle,
          vendorId: newProdVendorId,
          categoryId: catId,
          gender: newProdGender,
          basePrice: Number(newProdBasePrice),
          salePrice: newProdSalePrice ? Number(newProdSalePrice) : null,
          fabricSpec: newProdFabric,
          imageUrl: newProdImageUrl,
          sizes: newProdSizes,
          colorName: newProdColorName,
          stockQty: Number(newProdStock || 15),
          status: 'published',
          isFeatured: newProdFeatured,
        }),
      });
      setCreateProdOpen(false);
      setNewProdTitle('');
      setNewProdBasePrice('');
      setNewProdSalePrice('');
      await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
      notify('success', 'Product created and published');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to create product');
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
                    aria-label={`Edit ${c.name}`}
                    onClick={() => setEditCat({ ...c })}
                    className="h-9 w-9 border border-[#D2CFC5] flex items-center justify-center hover:border-[#1B3B2B] cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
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

      {/* S4: All Marketplace Products Catalog Editor */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="kicker text-[#4A4A48]">04 / All Marketplace Products ({data?.productsPagination?.total ?? 0})</h2>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              value={prodQ}
              onChange={(e) => {
                setProdQ(e.target.value);
                setProdPage(1);
              }}
              placeholder="Search product title..."
              className="min-h-[44px] border border-[#D2CFC5] bg-white px-4 text-[15px]"
            />
            <select
              value={prodStatus}
              onChange={(e) => {
                setProdStatus(e.target.value);
                setProdPage(1);
              }}
              className="min-h-[44px] border border-[#D2CFC5] bg-white px-3 text-[15px]"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="pending">Pending</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
            <Button type="button" onClick={() => setCreateProdOpen(true)}>
              + Add Product
            </Button>
          </div>
        </div>

        <DataTable headers={['Title', 'Vendor', 'Category', 'Base Price', 'Status', 'Action']}>
          {(data?.products || []).map((p) => (
            <tr key={p.id}>
              <td>
                <p className="font-medium text-[#111111]">{p.title}</p>
                {p.isFeatured && <span className="text-[12px] uppercase tracking-[0.1em] text-[#1B3B2B]">Featured</span>}
              </td>
              <td>{p.vendor.storeName}</td>
              <td>{p.category.name}</td>
              <td className="tabular-nums"><Price amount={p.basePrice} /></td>
              <td>
                <Badge tone={p.status === 'published' ? 'success' : p.status === 'archived' ? 'danger' : 'warning'}>
                  {p.status}
                </Badge>
              </td>
              <td>
                <Button size="sm" variant="outline" onClick={() => setEditProd({ ...p })}>
                  Edit
                </Button>
              </td>
            </tr>
          ))}
        </DataTable>

        {data?.productsPagination && data.productsPagination.totalPages > 1 && (
          <div className="flex items-center justify-end gap-3">
            <Button variant="outline" size="sm" disabled={prodPage <= 1} onClick={() => setProdPage((p) => p - 1)}>
              Previous
            </Button>
            <span className="text-[14px] tabular-nums text-[#4A4A48]">
              Page {prodPage} of {data.productsPagination.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={prodPage >= data.productsPagination.totalPages}
              onClick={() => setProdPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </section>

      <Modal open={Boolean(editCat)} onClose={() => setEditCat(null)} title={`Edit Category — ${editCat?.name}`}>
        {editCat && (
          <form onSubmit={handleSaveEditCategory} className="space-y-4">
            <Input
              label="Category Name"
              required
              value={editCat.name}
              onChange={(e) => setEditCat({ ...editCat, name: e.target.value })}
            />
            <Input
              label="Slug"
              required
              value={editCat.slug}
              onChange={(e) => setEditCat({ ...editCat, slug: e.target.value })}
            />
            <div className="space-y-2">
              <label className="block text-[13px] font-semibold uppercase tracking-[0.12em] text-[#4A4A48]">
                Parent Category
              </label>
              <select
                value={editCat.parentId || ''}
                onChange={(e) => setEditCat({ ...editCat, parentId: e.target.value || null })}
                className="min-h-[48px] w-full border border-[#D2CFC5] bg-white px-3 text-[15px]"
              >
                <option value="">Top-Level Category</option>
                {(data?.categories || [])
                  .filter((c) => c.id !== editCat.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
              </select>
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={editCat.isActive}
                onChange={(e) => setEditCat({ ...editCat, isActive: e.target.checked })}
                className="h-4 w-4 accent-[#1B3B2B]"
              />
              <span className="text-[15px]">Category Active</span>
            </label>
            <Button type="submit" className="w-full">Save Category</Button>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(editProd)} onClose={() => setEditProd(null)} title={`Edit Product — ${editProd?.title}`}>
        {editProd && (
          <form onSubmit={handleSaveEditProduct} className="space-y-4">
            <Input
              label="Product Title"
              required
              value={editProd.title}
              onChange={(e) => setEditProd({ ...editProd, title: e.target.value })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Base Price (BDT)"
                type="number"
                required
                value={editProd.basePrice}
                onChange={(e) => setEditProd({ ...editProd, basePrice: e.target.value })}
              />
              <div className="space-y-2">
                <label className="block text-[13px] font-semibold uppercase tracking-[0.12em] text-[#4A4A48]">
                  Category
                </label>
                <select
                  value={editProd.category.id}
                  onChange={(e) =>
                    setEditProd({
                      ...editProd,
                      category: { id: e.target.value, name: catLookup[e.target.value] || editProd.category.name },
                    })
                  }
                  className="min-h-[52px] w-full border border-[#D2CFC5] bg-white px-3 text-[15px]"
                >
                  {(data?.categories || []).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div className="space-y-2">
                <label className="block text-[13px] font-semibold uppercase tracking-[0.12em] text-[#4A4A48]">
                  Status
                </label>
                <select
                  value={editProd.status}
                  onChange={(e) => setEditProd({ ...editProd, status: e.target.value as CatalogProductItem['status'] })}
                  className="min-h-[48px] w-full border border-[#D2CFC5] bg-white px-3 text-[15px]"
                >
                  <option value="published">Published</option>
                  <option value="pending">Pending</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <label className="flex items-center gap-3 pt-6 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editProd.isFeatured}
                  onChange={(e) => setEditProd({ ...editProd, isFeatured: e.target.checked })}
                  className="h-4 w-4 accent-[#1B3B2B]"
                />
                <span className="text-[15px]">Featured on Storefront</span>
              </label>
            </div>
            <Button type="submit" className="w-full">Save Product Changes</Button>
          </form>
        )}
      </Modal>

      <Modal open={createProdOpen} onClose={() => setCreateProdOpen(false)} title="Add Marketplace Product">
        <form onSubmit={handleCreateProduct} className="space-y-4">
          <Input
            label="Product Title"
            value={newProdTitle}
            onChange={(e) => setNewProdTitle(e.target.value)}
            placeholder="Raw Linen Relaxed Shirt"
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <label className="block text-[13px] font-semibold uppercase tracking-[0.12em] text-[#4A4A48]">
                Vendor / Label
              </label>
              <select
                value={newProdVendorId}
                onChange={(e) => setNewProdVendorId(e.target.value)}
                className="min-h-[48px] w-full border border-[#D2CFC5] bg-white px-3 text-[15px]"
              >
                <option value="house">Nokshara House (Official)</option>
                {(data?.vendors || []).map((v) => (
                  <option key={v.id} value={v.id}>{v.storeName}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-[13px] font-semibold uppercase tracking-[0.12em] text-[#4A4A48]">
                Category
              </label>
              <select
                value={newProdCategoryId || data?.categories?.[0]?.id || ''}
                onChange={(e) => setNewProdCategoryId(e.target.value)}
                className="min-h-[48px] w-full border border-[#D2CFC5] bg-white px-3 text-[15px]"
              >
                {(data?.categories || []).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-2">
              <label className="block text-[13px] font-semibold uppercase tracking-[0.12em] text-[#4A4A48]">
                Section / Gender
              </label>
              <select
                value={newProdGender}
                onChange={(e) => setNewProdGender(e.target.value)}
                className="min-h-[48px] w-full border border-[#D2CFC5] bg-white px-3 text-[15px]"
              >
                <option value="Women">Women</option>
                <option value="Men">Men</option>
                <option value="Kids">Kids</option>
                <option value="Unisex">Unisex</option>
              </select>
            </div>
            <Input
              label="Base Price (BDT)"
              type="number"
              value={newProdBasePrice}
              onChange={(e) => setNewProdBasePrice(e.target.value)}
              placeholder="4500"
              required
            />
            <Input
              label="Sale Price (Optional)"
              type="number"
              value={newProdSalePrice}
              onChange={(e) => setNewProdSalePrice(e.target.value)}
              placeholder="3900"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Sizes (comma-separated)"
              value={newProdSizes}
              onChange={(e) => setNewProdSizes(e.target.value)}
              placeholder="S,M,L,XL"
            />
            <Input
              label="Color Name"
              value={newProdColorName}
              onChange={(e) => setNewProdColorName(e.target.value)}
              placeholder="Alabaster"
            />
            <Input
              label="Stock per Size"
              type="number"
              value={newProdStock}
              onChange={(e) => setNewProdStock(e.target.value)}
              placeholder="15"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Fabric Spec"
              value={newProdFabric}
              onChange={(e) => setNewProdFabric(e.target.value)}
            />
            <Input
              label="Image Path / URL"
              value={newProdImageUrl}
              onChange={(e) => setNewProdImageUrl(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={newProdFeatured}
              onChange={(e) => setNewProdFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#1B3B2B]"
            />
            <span className="text-[15px]">Featured on Storefront</span>
          </label>
          <Button type="submit" className="w-full">Create & Publish Product</Button>
        </form>
      </Modal>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
