'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const COLOR_PRESETS = [
  { name: 'Alabaster', hex: '#EDEAE2' },
  { name: 'Obsidian', hex: '#18181B' },
  { name: 'Bronze', hex: '#1B3B2B' },
  { name: 'Sand', hex: '#EAE8E1' },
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
  const [status, setStatus] = useState(initialProduct?.status || 'published');

  const [imageUrls, setImageUrls] = useState<string[]>(
    initialProduct?.images?.map((i) => i.url) || [
      '/images/products/shirt-1.webp',
      '/images/products/shirt-2.webp',
      '/images/products/shirt-3.webp',
    ],
  );
  const [newImgUrl, setNewImgUrl] = useState('');

  const [pickedColors, setPickedColors] = useState<string[]>(['Alabaster', 'Obsidian']);
  const [pickedSizes, setPickedSizes] = useState<string[]>(['S', 'M', 'L']);
  const [variants, setVariants] = useState<MatrixVariantRow[]>(initialProduct?.variants || []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const generateMatrix = () => {
    const prefix = (slug || title || 'RSH').slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, '');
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
        images: imageUrls.slice(0, 8).map((url, idx) => ({ url, sortOrder: idx })),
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
      router.push('/vendor/products');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex items-center justify-between border-b border-[#D2CFC5] pb-4">
        <div>
          <p className="kicker text-[#1B3B2B]">VARIANT MATRIX BUILDER</p>
          <h1 className="font-display text-2xl font-semibold text-[#111111] mt-1">
            {initialProduct ? 'Edit Apparel Listing' : 'New Apparel Listing'}
          </h1>
        </div>
        <Button type="submit" loading={saving}>Save Product</Button>
      </div>

      {error && <div className="border border-[#B71C1C] bg-[#FFF1F2] p-3 text-xs text-[#B71C1C]">{error}</div>}

      {/* S1: Basic Details */}
      <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#4A4A48]">01 / Basic Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!initialProduct) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
            }}
            required
          />
          <Input label="URL Slug" value={slug} onChange={(e) => setSlug(e.target.value)} required />
          <div className="space-y-1.5">
            <label className="kicker text-[#4A4A48]">Category</label>
            <select
              value={categoryId || categories[0]?.id || ''}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-11 w-full border border-[#D2CFC5] px-3 text-sm"
            >
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <Input label="Base Price (BDT)" type="number" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <label className="kicker text-[#4A4A48]">Editorial Description</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-[#D2CFC5] p-3 text-sm"
          />
        </div>
      </div>

      {/* S2: Multi-Image Media Studio */}
      <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#4A4A48]">02 / Media Studio (Up to 8 Portrait Photos)</h2>
        <div className="flex gap-2">
          <input
            type="url"
            value={newImgUrl}
            onChange={(e) => setNewImgUrl(e.target.value)}
            placeholder="Paste image URL..."
            className="h-10 flex-1 border border-[#D2CFC5] px-3 text-sm"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (newImgUrl && imageUrls.length < 8) {
                setImageUrls([...imageUrls, newImgUrl]);
                setNewImgUrl('');
              }
            }}
          >
            Add Photo
          </Button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {imageUrls.map((url, idx) => (
            <div key={idx} className="border border-[#D2CFC5] p-2 space-y-1">
              <p className="truncate text-[#4A4A48]">{idx === 0 ? 'Primary' : idx === 1 ? 'Hover Angle' : `Photo ${idx + 1}`}</p>
              <button
                type="button"
                onClick={() => setImageUrls(imageUrls.filter((_, i) => i !== idx))}
                className="text-[#B71C1C] underline"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* S3: Fashion Attributes */}
      <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#4A4A48]">03 / Fashion Attributes &amp; Fit</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Input label="Fabric Material" value={fabricSpec} onChange={(e) => setFabricSpec(e.target.value)} />
          <Input label="GSM Weight" type="number" value={gsmWeight} onChange={(e) => setGsmWeight(e.target.value)} />
          <div className="space-y-1.5">
            <label className="kicker text-[#4A4A48]">Fit Type</label>
            <select value={fitType} onChange={(e) => setFitType(e.target.value)} className="h-11 w-full border border-[#D2CFC5] px-3 text-sm">
              <option value="slim">Slim</option>
              <option value="regular">Regular</option>
              <option value="relaxed">Relaxed</option>
              <option value="oversized">Oversized</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="kicker text-[#4A4A48]">Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)} className="h-11 w-full border border-[#D2CFC5] px-3 text-sm">
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Kids">Kids</option>
              <option value="Unisex">Unisex</option>
            </select>
          </div>
        </div>
        <Input label="Care Instructions" value={careNotes} onChange={(e) => setCareNotes(e.target.value)} />
      </div>

      {/* S4: Dynamic Color x Size Variant Matrix Generator */}
      <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="kicker text-[#4A4A48]">04 / Color x Size Variant Matrix</h2>
          <Button type="button" variant="outline" size="sm" onClick={generateMatrix}>
            Generate Matrix Rows
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2">
            <p className="font-medium text-[#4A4A48]">Colors</p>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() =>
                    setPickedColors((prev) =>
                      prev.includes(c.name) ? prev.filter((x) => x !== c.name) : [...prev, c.name],
                    )
                  }
                  className={`flex items-center gap-1.5 border px-2.5 py-1 ${
                    pickedColors.includes(c.name) ? 'border-[#111111] bg-[#F5F4F0]' : 'border-[#D2CFC5]'
                  }`}
                >
                  <span className="h-3 w-3 rounded-full border border-[#D2CFC5]" style={{ backgroundColor: c.hex }} />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-medium text-[#4A4A48]">Sizes</p>
            <div className="flex flex-wrap gap-2">
              {SIZE_PRESETS.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() =>
                    setPickedSizes((prev) =>
                      prev.includes(sz) ? prev.filter((x) => x !== sz) : [...prev, sz],
                    )
                  }
                  className={`border px-3 py-1 ${
                    pickedSizes.includes(sz) ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#D2CFC5]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </div>

        {variants.length > 0 && (
          <div className="overflow-x-auto border border-[#D2CFC5]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F4F0] border-b border-[#D2CFC5]">
                <tr>
                  <th className="p-2.5">SKU</th>
                  <th className="p-2.5">Color</th>
                  <th className="p-2.5">Size</th>
                  <th className="p-2.5">Price</th>
                  <th className="p-2.5">Stock Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D2CFC5]">
                {variants.map((v, idx) => (
                  <tr key={v.sku + idx}>
                    <td className="p-2">
                      <input
                        value={v.sku}
                        onChange={(e) => {
                          const next = [...variants];
                          next[idx].sku = e.target.value;
                          setVariants(next);
                        }}
                        className="h-8 border border-[#D2CFC5] px-2 w-36"
                      />
                    </td>
                    <td className="p-2">{v.colorName}</td>
                    <td className="p-2">{v.sizeLabel}</td>
                    <td className="p-2">
                      <input
                        type="number"
                        value={v.price}
                        onChange={(e) => {
                          const next = [...variants];
                          next[idx].price = Number(e.target.value);
                          setVariants(next);
                        }}
                        className="h-8 border border-[#D2CFC5] px-2 w-24 tabular-nums"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        value={v.stockQty}
                        onChange={(e) => {
                          const next = [...variants];
                          next[idx].stockQty = Number(e.target.value);
                          setVariants(next);
                        }}
                        className="h-8 border border-[#D2CFC5] px-2 w-20 tabular-nums"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* S5: Visibility */}
      <div className="border border-[#D2CFC5] bg-white p-6 flex items-center justify-between">
        <div className="space-y-1">
          <p className="kicker text-[#4A4A48]">05 / Visibility Status</p>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 border border-[#D2CFC5] px-3 text-sm">
            <option value="draft">Save Draft</option>
            <option value="pending">Submit for Review</option>
            <option value="published">Publish</option>
          </select>
        </div>
        <Button type="submit" loading={saving} size="lg">Save &amp; Publish</Button>
      </div>
    </form>
  );
}
