'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { AdminButton, ImageUploadField, PageHeader } from '@/components/admin/AdminUI';

const COLOR_PRESETS = [
  { name: 'Alabaster', hex: '#EDEAE2' },
  { name: 'Obsidian', hex: '#18181B' },
  { name: 'Forest', hex: '#1B3B2B' },
  { name: 'Sand', hex: '#EAE8E1' },
  { name: 'Terracotta', hex: '#A44A3F' },
  { name: 'Navy', hex: '#1D2939' },
];
const SIZE_PRESETS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export interface MatrixVariantRow {
  sku: string;
  colorName: string;
  colorHex: string;
  sizeLabel: string;
  price: number;
  salePrice: number | null;
  stockQty: number;
}

export function VariantMatrixBuilder({
  initialProduct,
}: {
  initialProduct?: {
    id: string;
    title: string;
    slug: string;
    categoryId: string;
    description: string;
    gender: string;
    fabricSpec?: string;
    gsmWeight?: number;
    careNotes?: string;
    fitType: string;
    basePrice: number;
    status: string;
    images: Array<{ url: string; colorName?: string | null; sortOrder: number }>;
    variants: MatrixVariantRow[];
  };
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: categories = [] } = useQuery({
    queryKey: ['categories-list'],
    queryFn: () => apiFetch<Array<{ id: string; name: string }>>('/catalog/categories'),
  });

  const [title, setTitle] = useState(initialProduct?.title || '');
  const [slug, setSlug] = useState(initialProduct?.slug || '');
  const [categoryId, setCategoryId] = useState(initialProduct?.categoryId || '');
  const [gender, setGender] = useState(initialProduct?.gender || 'Men');
  const [description, setDescription] = useState(initialProduct?.description || '');
  const [fabricSpec, setFabricSpec] = useState(initialProduct?.fabricSpec || '100% Organic Linen');
  const [gsmWeight, setGsmWeight] = useState(String(initialProduct?.gsmWeight || 180));
  const [careNotes, setCareNotes] = useState(initialProduct?.careNotes || 'Cold gentle wash');
  const [fitType, setFitType] = useState(initialProduct?.fitType || 'regular');
  const [basePrice, setBasePrice] = useState(String(initialProduct?.basePrice || 3200));
  const [status, setStatus] = useState(initialProduct?.status || 'draft');

  const [imageUrls, setImageUrls] = useState<string[]>(
    initialProduct?.images?.length ? initialProduct.images.map((i) => i.url) : [''],
  );

  const [pickedColors, setPickedColors] = useState<string[]>(['Alabaster', 'Obsidian']);
  const [pickedSizes, setPickedSizes] = useState<string[]>(['S', 'M', 'L']);
  const [variants, setVariants] = useState<MatrixVariantRow[]>(initialProduct?.variants || []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const generateMatrix = () => {
    const prefix = (slug || title || 'NKS').slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, '');
    const rows: MatrixVariantRow[] = [];
    for (const cName of pickedColors) {
      const col = COLOR_PRESETS.find((c) => c.name === cName) || { name: cName, hex: '#111111' };
      for (const sz of pickedSizes) {
        rows.push({
          sku: `${prefix}-${cName.slice(0, 3).toUpperCase()}-${sz}`,
          colorName: col.name,
          colorHex: col.hex,
          sizeLabel: sz,
          price: Number(basePrice || 3200),
          salePrice: null,
          stockQty: 10,
        });
      }
    }
    setVariants(rows);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const cleanImages = imageUrls.map((u) => u.trim()).filter(Boolean);
      const payload = {
        title,
        slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        categoryId: categoryId || categories[0]?.id,
        description,
        gender,
        fabricSpec,
        gsmWeight: Number(gsmWeight) || undefined,
        careNotes,
        fitType,
        basePrice: Number(basePrice),
        status,
        images: (cleanImages.length ? cleanImages : ['/images/banners/hero-1.webp']).slice(0, 8).map((url, idx) => ({
          url,
          sortOrder: idx,
        })),
        variants: variants.length
          ? variants
          : [
              {
                sku: `${(slug || 'SKU').toUpperCase()}-STD-M`,
                colorName: 'Alabaster',
                colorHex: '#EDEAE2',
                sizeLabel: 'M',
                price: Number(basePrice),
                salePrice: null,
                stockQty: 10,
              },
            ],
      };

      if (initialProduct) {
        await apiFetch(`/vendor/products/${initialProduct.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/vendor/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      await queryClient.invalidateQueries({ queryKey: ['vendor-products'] });
      await queryClient.invalidateQueries({ queryKey: ['vendor-products-all'] });
      await queryClient.invalidateQueries({ queryKey: ['vendor-overview-badge'] });
      router.push('/vendor/products');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-5xl">
      <PageHeader
        title={initialProduct ? 'Edit Product' : 'Add Product'}
        description="Set product details, upload garment photos, and configure colors, sizes, and stock."
        actions={
          <>
            <Link
              href="/vendor/products"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D9D8D2] bg-white px-4 text-[14px] font-medium text-[#111111] hover:bg-[#F7F7F5]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </Link>
            <AdminButton type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Product'}
            </AdminButton>
          </>
        }
      />

      {error && (
        <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-[14px] text-[#9F1239]">
          {error}
        </div>
      )}

      {/* Basic Details */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-5">
        <h2 className="text-[16px] font-semibold text-[#111111]">Basic Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Product Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!initialProduct) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
              }}
              placeholder="e.g. Tailored Linen Overshirt"
              required
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">URL Slug</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="tailored-linen-overshirt"
              required
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Category</label>
            <select
              value={categoryId || categories[0]?.id || ''}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Base Price (BDT)</label>
            <input
              type="number"
              min={0}
              value={basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
              required
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] tabular-nums focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[13px] font-medium text-[#3F3F3C]">Description</label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the garment silhouette, fabric feel, and tailoring details..."
            className="w-full rounded-lg border border-[#D9D8D2] bg-white p-3 text-[14px] focus:border-[#1B3B2B] focus:outline-none"
          />
        </div>
      </div>

      {/* Product Photos */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-[#111111]">Product Photos</h2>
            <p className="text-[13px] text-[#62625E]">Upload up to 8 studio photos. First photo is the main thumbnail.</p>
          </div>
          {imageUrls.length < 8 && (
            <AdminButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setImageUrls([...imageUrls, ''])}
            >
              <Plus className="h-4 w-4" />
              <span>Add Photo Slot</span>
            </AdminButton>
          )}
        </div>

        <div className="space-y-4">
          {imageUrls.map((url, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-xl border border-[#EEEDE8] bg-[#FAFAF8] p-4"
            >
              <div className="flex-1 min-w-0">
                <ImageUploadField
                  label={idx === 0 ? 'Primary Photo' : idx === 1 ? 'Second / Hover Photo' : `Photo ${idx + 1}`}
                  value={url}
                  onChange={(nextUrl) => {
                    const next = [...imageUrls];
                    next[idx] = nextUrl;
                    setImageUrls(next);
                  }}
                />
              </div>
              {imageUrls.length > 1 && (
                <button
                  type="button"
                  onClick={() => setImageUrls(imageUrls.filter((_, i) => i !== idx))}
                  aria-label="Remove photo slot"
                  className="mt-6 h-9 w-9 shrink-0 flex items-center justify-center rounded-lg border border-[#E6E5E0] bg-white text-[#9F1239] hover:bg-[#FFF1F2] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Fabric & Fit */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-5">
        <h2 className="text-[16px] font-semibold text-[#111111]">Fabric &amp; Fit Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Fabric</label>
            <input
              type="text"
              value={fabricSpec}
              onChange={(e) => setFabricSpec(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">GSM Weight</label>
            <input
              type="number"
              value={gsmWeight}
              onChange={(e) => setGsmWeight(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px] tabular-nums"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Fit</label>
            <select
              value={fitType}
              onChange={(e) => setFitType(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px]"
            >
              <option value="slim">Slim</option>
              <option value="regular">Regular</option>
              <option value="relaxed">Relaxed</option>
              <option value="oversized">Oversized</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-[#3F3F3C]">Department</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px]"
            >
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Kids">Kids</option>
              <option value="Unisex">Unisex</option>
            </select>
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="block text-[13px] font-medium text-[#3F3F3C]">Care Instructions</label>
          <input
            type="text"
            value={careNotes}
            onChange={(e) => setCareNotes(e.target.value)}
            className="h-10 w-full rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px]"
          />
        </div>
      </div>

      {/* Color x Size Matrix */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-[#111111]">Colors, Sizes &amp; Stock</h2>
            <p className="text-[13px] text-[#62625E]">Pick options below, generate rows, then adjust SKU, price, or stock per variant.</p>
          </div>
          <AdminButton type="button" variant="secondary" size="sm" onClick={generateMatrix}>
            Generate Variant Rows
          </AdminButton>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-[13px]">
          <div className="space-y-2">
            <p className="font-medium text-[#3F3F3C]">Colors</p>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((c) => {
                const picked = pickedColors.includes(c.name);
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() =>
                      setPickedColors((prev) =>
                        prev.includes(c.name) ? prev.filter((x) => x !== c.name) : [...prev, c.name],
                      )
                    }
                    className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 transition-colors cursor-pointer ${
                      picked
                        ? 'border-[#1B3B2B] bg-[#ECFDF3] text-[#166534] font-medium'
                        : 'border-[#D9D8D2] bg-white text-[#3F3F3C] hover:bg-[#F7F7F5]'
                    }`}
                  >
                    <span className="h-3.5 w-3.5 rounded-full border border-[#D2CFC5]" style={{ backgroundColor: c.hex }} />
                    <span>{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-medium text-[#3F3F3C]">Sizes</p>
            <div className="flex flex-wrap gap-2">
              {SIZE_PRESETS.map((sz) => {
                const picked = pickedSizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() =>
                      setPickedSizes((prev) =>
                        prev.includes(sz) ? prev.filter((x) => x !== sz) : [...prev, sz],
                      )
                    }
                    className={`h-9 min-w-[44px] rounded-lg border px-3 transition-colors cursor-pointer ${
                      picked
                        ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white font-medium'
                        : 'border-[#D9D8D2] bg-white text-[#3F3F3C] hover:bg-[#F7F7F5]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {variants.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-[#E6E5E0]">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-[#FAFAF8] text-[12px] font-semibold uppercase tracking-[0.04em] text-[#62625E] border-b border-[#E6E5E0]">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Color</th>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Price (BDT)</th>
                  <th className="px-4 py-3">Stock Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEDE8]">
                {variants.map((v, idx) => (
                  <tr key={v.sku + idx}>
                    <td className="px-4 py-2.5">
                      <input
                        value={v.sku}
                        onChange={(e) => {
                          const next = [...variants];
                          next[idx].sku = e.target.value;
                          setVariants(next);
                        }}
                        className="h-9 w-40 rounded-lg border border-[#D9D8D2] bg-white px-2.5"
                      />
                    </td>
                    <td className="px-4 py-2.5 text-[#3F3F3C]">{v.colorName}</td>
                    <td className="px-4 py-2.5 font-medium">{v.sizeLabel}</td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        value={v.price}
                        onChange={(e) => {
                          const next = [...variants];
                          next[idx].price = Number(e.target.value);
                          setVariants(next);
                        }}
                        className="h-9 w-28 rounded-lg border border-[#D9D8D2] bg-white px-2.5 tabular-nums"
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        value={v.stockQty}
                        onChange={(e) => {
                          const next = [...variants];
                          next[idx].stockQty = Number(e.target.value);
                          setVariants(next);
                        }}
                        className="h-9 w-24 rounded-lg border border-[#D9D8D2] bg-white px-2.5 tabular-nums"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Visibility & Save */}
      <div className="rounded-xl border border-[#E6E5E0] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <label className="block text-[13px] font-medium text-[#3F3F3C]">Listing Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 rounded-lg border border-[#D9D8D2] bg-white px-3 text-[14px]"
          >
            <option value="draft">Save as Draft</option>
            <option value="pending">Submit for Review</option>
            <option value="published">Publish Live</option>
          </select>
        </div>
        <AdminButton type="submit" disabled={saving} className="h-11 px-6">
          {saving ? 'Saving...' : initialProduct ? 'Save Changes' : 'Save Product'}
        </AdminButton>
      </div>
    </form>
  );
}
