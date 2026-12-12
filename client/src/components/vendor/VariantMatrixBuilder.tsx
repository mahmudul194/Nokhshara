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
  { name: 'Bronze', hex: '#8C6239' },
  { name: 'Sand', hex: '#D6C3A5' },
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
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=900&auto=format&fit=crop',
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
      const col = COLOR_PRESETS.find((c) => c.name === cName) || { name: cName, hex: '#141416' };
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
      <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-4">
        <div>
          <p className="kicker text-[#8C6239]">VARIANT MATRIX BUILDER</p>
          <h1 className="font-display text-2xl font-semibold text-[#141416] mt-1">
            {initialProduct ? 'Edit Apparel Listing' : 'New Apparel Listing'}
          </h1>
        </div>
        <Button type="submit" loading={saving}>Save Product</Button>
      </div>

      {error && <div className="border border-[#9F1239] bg-[#FFF1F2] p-3 text-xs text-[#9F1239]">{error}</div>}

      {/* S1: Basic Details */}
      <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#52525B]">01 / Basic Details</h2>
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
            <label className="kicker text-[#52525B]">Category</label>
            <select
              value={categoryId || categories[0]?.id || ''}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-11 w-full border border-[#E7E5DF] px-3 text-sm"
            >
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <Input label="Base Price (BDT)" type="number" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <label className="kicker text-[#52525B]">Editorial Description</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-[#E7E5DF] p-3 text-sm"
          />
        </div>
      </div>

      {/* S2: Multi-Image Media Studio */}
      <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#52525B]">02 / Media Studio (Up to 8 Portrait Photos)</h2>
        <div className="flex gap-2">
          <input
            type="url"
            value={newImgUrl}
            onChange={(e) => setNewImgUrl(e.target.value)}
            placeholder="Paste image URL..."
            className="h-10 flex-1 border border-[#E7E5DF] px-3 text-sm"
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
            <div key={idx} className="border border-[#E7E5DF] p-2 space-y-1">
              <p className="truncate text-[#52525B]">{idx === 0 ? 'Primary' : idx === 1 ? 'Hover Angle' : `Photo ${idx + 1}`}</p>
              <button
                type="button"
                onClick={() => setImageUrls(imageUrls.filter((_, i) => i !== idx))}
                className="text-[#9F1239] underline"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* S3: Fashion Attributes */}
      <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
        <h2 className="kicker text-[#52525B]">03 / Fashion Attributes &amp; Fit</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Input label="Fabric Material" value={fabricSpec} onChange={(e) => setFabricSpec(e.target.value)} />
          <Input label="GSM Weight" type="number" value={gsmWeight} onChange={(e) => setGsmWeight(e.target.value)} />
          <div className="space-y-1.5">
            <label className="kicker text-[#52525B]">Fit Type</label>
            <select value={fitType} onChange={(e) => setFitType(e.target.value)} className="h-11 w-full border border-[#E7E5DF] px-3 text-sm">
              <option value="slim">Slim</option>
              <option value="regular">Regular</option>
              <option value="relaxed">Relaxed</option>
              <option value="oversized">Oversized</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="kicker text-[#52525B]">Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)} className="h-11 w-full border border-[#E7E5DF] px-3 text-sm">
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
      <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="kicker text-[#52525B]">04 / Color x Size Variant Matrix</h2>
          <Button type="button" variant="outline" size="sm" onClick={generateMatrix}>
            Generate Matrix Rows
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2">
            <p className="font-medium text-[#52525B]">Colors</p>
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
                    pickedColors.includes(c.name) ? 'border-[#141416] bg-[#FAF9F6]' : 'border-[#E7E5DF]'
                  }`}
                >
                  <span className="h-3 w-3 rounded-full border border-[#E7E5DF]" style={{ backgroundColor: c.hex }} />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-medium text-[#52525B]">Sizes</p>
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
                    pickedSizes.includes(sz) ? 'border-[#141416] bg-[#141416] text-white' : 'border-[#E7E5DF]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </div>

        {variants.length > 0 && (
          <div className="overflow-x-auto border border-[#E7E5DF]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF9F6] border-b border-[#E7E5DF]">
                <tr>
                  <th className="p-2.5">SKU</th>
                  <th className="p-2.5">Color</th>
                  <th className="p-2.5">Size</th>
                  <th className="p-2.5">Price</th>
                  <th className="p-2.5">Stock Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5DF]">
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
                        className="h-8 border border-[#E7E5DF] px-2 w-36"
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
                        className="h-8 border border-[#E7E5DF] px-2 w-24 tabular-nums"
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
                        className="h-8 border border-[#E7E5DF] px-2 w-20 tabular-nums"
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
      <div className="border border-[#E7E5DF] bg-white p-6 flex items-center justify-between">
        <div className="space-y-1">
          <p className="kicker text-[#52525B]">05 / Visibility Status</p>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 border border-[#E7E5DF] px-3 text-sm">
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
