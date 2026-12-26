'use client';

import { Suspense, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Price } from '@/components/ui/Price';
import {
  AdminButton,
  AdminToast,
  ConfirmDialog,
  ImageUploadField,
  PageHeader,
  SlideOver,
  StatusPill,
  TabBar,
} from '@/components/admin/AdminUI';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

interface ProductItem {
  id: string;
  title: string;
  basePrice: string;
  gender?: string;
  description?: string;
  status: 'draft' | 'pending' | 'published' | 'archived';
  isFeatured: boolean;
  vendor: { storeName: string };
  category: { id: string; name: string };
  images?: Array<{ url: string }>;
}

interface AdminCatalogPayload {
  categories: CategoryItem[];
  pendingProducts: ProductItem[];
  products: ProductItem[];
  productsPagination: { page: number; total: number; totalPages: number };
  vendors?: Array<{ id: string; storeName: string }>;
}

function AdminProductsInner() {
  const sp = useSearchParams();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState(sp.get('tab') || 'all');
  const [q, setQ] = useState(sp.get('q') || '');
  const [page, setPage] = useState(1);

  const [reviewProd, setReviewProd] = useState<ProductItem | null>(null);
  const [editImage, setEditImage] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProductItem | null>(null);
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const [newForm, setNewForm] = useState({
    title: '',
    vendorId: 'house',
    categoryId: '',
    gender: 'Women',
    basePrice: '',
    salePrice: '',
    fabricSpec: '100% Organic Cotton',
    imageUrl: '',
    sizes: 'S,M,L,XL',
    colorName: 'Neutral',
    stockQty: '15',
    isFeatured: false,
  });

  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-catalog', q, tab, page],
    queryFn: () =>
      apiFetch<AdminCatalogPayload>(
        `/admin/catalog?q=${encodeURIComponent(q)}&status=${tab}&page=${page}`,
      ),
  });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin-catalog'] });
    await queryClient.invalidateQueries({ queryKey: ['admin-overview-badge'] });
  };

  const openEditor = (p: ProductItem) => {
    setReviewProd(p);
    setEditImage(p.images?.[0]?.url || '');
  };

  const saveEdit = async () => {
    if (!reviewProd) return;
    try {
      await apiFetch(`/admin/products/${reviewProd.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: reviewProd.title,
          basePrice: Number(reviewProd.basePrice),
          categoryId: reviewProd.category.id,
          status: reviewProd.status,
          isFeatured: reviewProd.isFeatured,
          gender: reviewProd.gender,
          imageUrl: editImage || undefined,
        }),
      });
      await refresh();
      setReviewProd(null);
      notify('success', 'Product saved');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed');
    }
  };

  const moderate = async (id: string, status: 'published' | 'archived') => {
    try {
      await apiFetch(`/admin/products/${id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await refresh();
      setReviewProd(null);
      notify('success', status === 'published' ? 'Product approved and published' : 'Product rejected');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Action failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/admin/products/${deleteTarget.id}`, { method: 'DELETE' });
      await refresh();
      setDeleteTarget(null);
      setReviewProd(null);
      notify('success', 'Product deleted');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!newForm.title.trim() || !newForm.basePrice || !newForm.categoryId) {
      notify('error', 'Please fill title, category, and price');
      return;
    }
    try {
      await apiFetch('/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          title: newForm.title,
          vendorId: newForm.vendorId,
          categoryId: newForm.categoryId,
          gender: newForm.gender,
          basePrice: Number(newForm.basePrice),
          salePrice: newForm.salePrice ? Number(newForm.salePrice) : undefined,
          fabricSpec: newForm.fabricSpec,
          imageUrl: newForm.imageUrl || undefined,
          sizes: newForm.sizes,
          colorName: newForm.colorName,
          stockQty: Number(newForm.stockQty || 10),
          isFeatured: newForm.isFeatured,
          status: 'published',
        }),
      });
      await refresh();
      setAddOpen(false);
      setNewForm({
        title: '',
        vendorId: 'house',
        categoryId: '',
        gender: 'Women',
        basePrice: '',
        salePrice: '',
        fabricSpec: '100% Organic Cotton',
        imageUrl: '',
        sizes: 'S,M,L,XL',
        colorName: 'Neutral',
        stockQty: '15',
        isFeatured: false,
      });
      notify('success', 'Product added to store');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Create failed');
    }
  };

  const list = data?.products ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Approve new seller listings, edit prices, upload photos, or add products directly."
        actions={
          <AdminButton onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </AdminButton>
        }
      />

      <TabBar
        active={tab}
        onChange={(id) => {
          setTab(id);
          setPage(1);
        }}
        tabs={[
          { id: 'all', label: 'All Products' },
          { id: 'pending', label: 'Needs Review', count: data?.pendingProducts?.length ?? 0 },
          { id: 'published', label: 'Published' },
          { id: 'draft', label: 'Drafts' },
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="h-4 w-4 text-[#7A7A75] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search products..."
            className="w-full h-10 rounded-lg border border-[#D9D8D2] bg-white pl-9 pr-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
              <tr>
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3">Seller</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3">Price</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#7A7A75]">
                    Loading products...
                  </td>
                </tr>
              ) : list.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#7A7A75]">
                    No products found.
                  </td>
                </tr>
              ) : (
                list.map((prod) => (
                  <tr key={prod.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-10 rounded-md overflow-hidden border border-[#E6E5E0] bg-[#F4F3EE] shrink-0">
                          {prod.images?.[0]?.url && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={prod.images[0].url} alt={prod.title} className="h-full w-full object-cover" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#111111] truncate max-w-[260px]">{prod.title}</p>
                          {prod.isFeatured && (
                            <span className="text-[11px] font-medium text-[#1B3B2B]">Featured</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-[#52524E]">{prod.vendor.storeName}</td>
                    <td className="px-6 py-3.5 text-[#52524E]">{prod.category.name}</td>
                    <td className="px-6 py-3.5 font-medium tabular-nums">
                      <Price amount={prod.basePrice} />
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusPill status={prod.status} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <AdminButton variant="secondary" size="sm" onClick={() => openEditor(prod)}>
                        {prod.status === 'pending' ? 'Review' : 'Edit'}
                      </AdminButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {(data?.productsPagination.totalPages ?? 1) > 1 && (
          <div className="flex items-center justify-between border-t border-[#E6E5E0] px-6 py-3 text-[13px] text-[#62625E]">
            <span>
              Page {page} of {data?.productsPagination.totalPages} ({data?.productsPagination.total} total)
            </span>
            <div className="flex gap-2">
              <AdminButton variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </AdminButton>
              <AdminButton
                variant="secondary"
                size="sm"
                disabled={page >= (data?.productsPagination.totalPages ?? 1)}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </AdminButton>
            </div>
          </div>
        )}
      </div>

      {/* Review / Edit Slide-Over */}
      <SlideOver
        open={Boolean(reviewProd)}
        onClose={() => setReviewProd(null)}
        title={reviewProd?.title || ''}
        subtitle={reviewProd ? `Sold by ${reviewProd.vendor.storeName}` : ''}
        footer={
          reviewProd && (
            <>
              <AdminButton
                variant="ghost"
                className="mr-auto text-[#9F1239] hover:text-[#881337]"
                onClick={() => setDeleteTarget(reviewProd)}
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </AdminButton>
              {reviewProd.status === 'pending' ? (
                <>
                  <AdminButton variant="danger" onClick={() => moderate(reviewProd.id, 'archived')}>
                    Reject
                  </AdminButton>
                  <AdminButton onClick={() => moderate(reviewProd.id, 'published')}>
                    Approve &amp; Publish
                  </AdminButton>
                </>
              ) : (
                <>
                  <AdminButton variant="secondary" onClick={() => setReviewProd(null)}>
                    Cancel
                  </AdminButton>
                  <AdminButton onClick={saveEdit}>Save Changes</AdminButton>
                </>
              )}
            </>
          )
        }
      >
        {reviewProd && (
          <div className="space-y-4">
            <ImageUploadField label="Product Photo" value={editImage} onChange={setEditImage} />

            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Product Name</label>
              <input
                value={reviewProd.title}
                onChange={(e) => setReviewProd({ ...reviewProd, title: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#3F3F3C]">Price (BDT)</label>
                <input
                  type="number"
                  value={reviewProd.basePrice}
                  onChange={(e) => setReviewProd({ ...reviewProd, basePrice: e.target.value })}
                  className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#3F3F3C]">Status</label>
                <select
                  value={reviewProd.status}
                  onChange={(e) =>
                    setReviewProd({ ...reviewProd, status: e.target.value as ProductItem['status'] })
                  }
                  className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px] bg-white"
                >
                  <option value="published">Published</option>
                  <option value="pending">Needs Review</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#3F3F3C]">Category</label>
                <select
                  value={reviewProd.category.id}
                  onChange={(e) => {
                    const cat = (data?.categories ?? []).find((c) => c.id === e.target.value);
                    if (cat) setReviewProd({ ...reviewProd, category: { id: cat.id, name: cat.name } });
                  }}
                  className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px] bg-white"
                >
                  {(data?.categories ?? []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#3F3F3C]">Audience</label>
                <select
                  value={reviewProd.gender || 'Unisex'}
                  onChange={(e) => setReviewProd({ ...reviewProd, gender: e.target.value })}
                  className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px] bg-white"
                >
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Kids">Kids</option>
                  <option value="Unisex">Unisex</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2.5 pt-1 text-[14px] text-[#111111] cursor-pointer">
              <input
                type="checkbox"
                checked={reviewProd.isFeatured}
                onChange={(e) => setReviewProd({ ...reviewProd, isFeatured: e.target.checked })}
                className="h-4 w-4 rounded border-[#D9D8D2]"
              />
              <span>Highlight as featured product</span>
            </label>
          </div>
        )}
      </SlideOver>

      {/* Add Product Slide-Over */}
      <SlideOver
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Product"
        subtitle="Publish a product directly to the live store."
        footer={
          <>
            <AdminButton variant="secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="add-product-form">
              Publish Product
            </AdminButton>
          </>
        }
      >
        <form id="add-product-form" onSubmit={handleCreate} className="space-y-4">
          <ImageUploadField
            label="Product Photo (Garment-only recommended)"
            value={newForm.imageUrl}
            onChange={(url) => setNewForm({ ...newForm, imageUrl: url })}
          />
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Product Title *</label>
            <input
              required
              value={newForm.title}
              onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
              placeholder="e.g. Raw Cotton Overshirt"
              className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Seller</label>
              <select
                value={newForm.vendorId}
                onChange={(e) => setNewForm({ ...newForm, vendorId: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px] bg-white"
              >
                <option value="house">Nokshara House</option>
                {(data?.vendors ?? []).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.storeName}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Category *</label>
              <select
                required
                value={newForm.categoryId}
                onChange={(e) => setNewForm({ ...newForm, categoryId: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px] bg-white"
              >
                <option value="">Choose category</option>
                {(data?.categories ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Price (BDT) *</label>
              <input
                required
                type="number"
                value={newForm.basePrice}
                onChange={(e) => setNewForm({ ...newForm, basePrice: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Sale Price (optional)</label>
              <input
                type="number"
                value={newForm.salePrice}
                onChange={(e) => setNewForm({ ...newForm, salePrice: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Audience</label>
              <select
                value={newForm.gender}
                onChange={(e) => setNewForm({ ...newForm, gender: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px] bg-white"
              >
                <option value="Women">Women</option>
                <option value="Men">Men</option>
                <option value="Kids">Kids</option>
                <option value="Unisex">Unisex</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Sizes</label>
              <input
                value={newForm.sizes}
                onChange={(e) => setNewForm({ ...newForm, sizes: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-[#3F3F3C]">Stock / Size</label>
              <input
                type="number"
                value={newForm.stockQty}
                onChange={(e) => setNewForm({ ...newForm, stockQty: e.target.value })}
                className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
              />
            </div>
          </div>
        </form>
      </SlideOver>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete product?"
        message={`This permanently removes "${deleteTarget?.title}" from the store.`}
        confirmLabel="Delete Product"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="py-12 text-sm text-[#62625E]">Loading products...</div>}>
      <AdminProductsInner />
    </Suspense>
  );
}
