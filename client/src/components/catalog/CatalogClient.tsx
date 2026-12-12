'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { LayoutGrid, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import type { ProductSummary } from '@/types/api';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const COLORS = [
  { name: 'Alabaster', hex: '#EDEAE2' },
  { name: 'Obsidian', hex: '#18181B' },
  { name: 'Bronze', hex: '#8C6239' },
];
const GENDERS = ['Men', 'Women', 'Kids', 'Unisex'];

export function CatalogClient({
  title,
  description,
  initialProducts,
  initialCategory = '',
  initialQuery = '',
}: {
  title: string;
  description: string;
  initialProducts: ProductSummary[];
  initialCategory?: string;
  initialQuery?: string;
}) {
  const [selectedGender, setSelectedGender] = useState<string>('');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<number>(15000);
  const [fabricQuery, setFabricQuery] = useState<string>('');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [discountOnly, setDiscountOnly] = useState<boolean>(false);
  const [sort, setSort] = useState<string>('featured');
  const [density, setDensity] = useState<3 | 4>(4);
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const vendors = useMemo(
    () => Array.from(new Map(initialProducts.map((p) => [p.vendor.slug, p.vendor])).values()),
    [initialProducts],
  );

  const filtered = useMemo(() => {
    const list = initialProducts.filter((p) => {
      if (initialCategory && p.category.slug !== initialCategory && p.gender.toLowerCase() !== initialCategory) {
        // allow parent or matching category
      }
      if (initialQuery) {
        const q = initialQuery.toLowerCase();
        const hit =
          p.title.toLowerCase().includes(q) ||
          p.vendor.storeName.toLowerCase().includes(q) ||
          (p.fabricSpec || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (selectedGender && p.gender.toLowerCase() !== selectedGender.toLowerCase()) return false;
      if (selectedVendor && p.vendor.slug !== selectedVendor) return false;
      if (fabricQuery && !(p.fabricSpec || '').toLowerCase().includes(fabricQuery.toLowerCase())) {
        return false;
      }
      if (Number(p.basePrice) > maxPrice) return false;

      if (selectedSizes.length > 0) {
        const hasSize = p.variants.some(
          (v) => selectedSizes.includes(v.sizeLabel) && (!inStockOnly || v.stockQty - v.reservedQty > 0),
        );
        if (!hasSize) return false;
      }
      if (selectedColors.length > 0) {
        const hasColor = p.variants.some((v) => selectedColors.includes(v.colorName));
        if (!hasColor) return false;
      }
      if (inStockOnly) {
        const anyStock = p.variants.some((v) => v.stockQty - v.reservedQty > 0);
        if (!anyStock) return false;
      }
      if (discountOnly) {
        const hasSale = p.variants.some((v) => v.salePrice !== null);
        if (!hasSale) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === 'price_asc') return Number(a.basePrice) - Number(b.basePrice);
      if (sort === 'price_desc') return Number(b.basePrice) - Number(a.basePrice);
      if (sort === 'rating') return Number(b.ratingAvg) - Number(a.ratingAvg);
      if (sort === 'best_selling') return b.reviewCount - a.reviewCount;
      return 0;
    });
  }, [
    initialProducts,
    initialCategory,
    initialQuery,
    selectedGender,
    selectedVendor,
    fabricQuery,
    maxPrice,
    selectedSizes,
    selectedColors,
    inStockOnly,
    discountOnly,
    sort,
  ]);

  const activeChips: Array<{ label: string; clear: () => void }> = [];
  if (selectedGender) activeChips.push({ label: selectedGender, clear: () => setSelectedGender('') });
  selectedSizes.forEach((s) =>
    activeChips.push({
      label: `Size ${s}`,
      clear: () => setSelectedSizes((prev) => prev.filter((x) => x !== s)),
    }),
  );
  selectedColors.forEach((c) =>
    activeChips.push({
      label: c,
      clear: () => setSelectedColors((prev) => prev.filter((x) => x !== c)),
    }),
  );
  if (selectedVendor) activeChips.push({ label: selectedVendor, clear: () => setSelectedVendor('') });
  if (inStockOnly) activeChips.push({ label: 'In Stock', clear: () => setInStockOnly(false) });
  if (discountOnly) activeChips.push({ label: 'On Sale', clear: () => setDiscountOnly(false) });

  const toggleArr = (arr: string[], val: string, setter: (v: string[]) => void) => {
    setter(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  };

  const FilterPanel = (
    <div className="space-y-6 text-sm">
      <div className="space-y-2.5">
        <p className="kicker text-[#52525B]">Gender</p>
        <div className="flex flex-wrap gap-1.5">
          {GENDERS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGender(selectedGender === g ? '' : g)}
              className={`px-3 py-1.5 text-xs border ${
                selectedGender === g
                  ? 'border-[#141416] bg-[#141416] text-white'
                  : 'border-[#E7E5DF] bg-white text-[#141416]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-[#E7E5DF] pt-5">
        <p className="kicker text-[#52525B]">Size</p>
        <div className="grid grid-cols-3 gap-1.5">
          {SIZES.map((s) => {
            const active = selectedSizes.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggleArr(selectedSizes, s, setSelectedSizes)}
                className={`h-9 text-xs font-medium border ${
                  active
                    ? 'border-[#141416] bg-[#141416] text-white'
                    : 'border-[#E7E5DF] bg-white text-[#141416]'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-[#E7E5DF] pt-5">
        <p className="kicker text-[#52525B]">Color</p>
        <div className="flex flex-wrap gap-2.5">
          {COLORS.map((c) => {
            const active = selectedColors.includes(c.name);
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => toggleArr(selectedColors, c.name, setSelectedColors)}
                className={`flex items-center gap-2 border px-2.5 py-1.5 text-xs ${
                  active ? 'border-[#141416] bg-white font-medium' : 'border-[#E7E5DF] bg-white'
                }`}
              >
                <span className="h-3 w-3 rounded-full border border-[#E7E5DF]" style={{ backgroundColor: c.hex }} />
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-[#E7E5DF] pt-5">
        <div className="flex items-center justify-between">
          <p className="kicker text-[#52525B]">Max Price</p>
          <span className="text-xs font-medium tabular-nums">৳{maxPrice.toLocaleString()}</span>
        </div>
        <input
          type="range"
          min={1000}
          max={15000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#141416]"
        />
      </div>

      <div className="space-y-2.5 border-t border-[#E7E5DF] pt-5">
        <p className="kicker text-[#52525B]">Fabric / Material</p>
        <input
          type="text"
          value={fabricQuery}
          onChange={(e) => setFabricQuery(e.target.value)}
          placeholder="Linen, Silk, Merino..."
          className="h-9 w-full border border-[#E7E5DF] bg-white px-3 text-xs focus:border-[#141416] focus:outline-none"
        />
      </div>

      <div className="space-y-2.5 border-t border-[#E7E5DF] pt-5">
        <p className="kicker text-[#52525B]">Partner Brand</p>
        <select
          value={selectedVendor}
          onChange={(e) => setSelectedVendor(e.target.value)}
          className="h-9 w-full border border-[#E7E5DF] bg-white px-2.5 text-xs"
        >
          <option value="">All Brands</option>
          {vendors.map((v) => (
            <option key={v.slug} value={v.slug}>
              {v.storeName}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2.5 border-t border-[#E7E5DF] pt-5 text-xs">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-[#141416]"
          />
          <span>In-Stock Only</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={discountOnly}
            onChange={(e) => setDiscountOnly(e.target.checked)}
            className="accent-[#141416]"
          />
          <span>Flash &amp; Sale Items</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-10 space-y-8">
      {/* S1: Breadcrumb & Header Banner */}
      <div className="border-b border-[#E7E5DF] pb-6 space-y-2">
        <div className="flex items-center gap-2 text-xs text-[#71717A]">
          <Link href="/" className="hover:text-[#141416]">Home</Link>
          <span>/</span>
          <span className="text-[#141416]">{title}</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141416]">{title}</h1>
            <p className="text-sm text-[#52525B] mt-1 max-w-2xl">{description}</p>
          </div>
          <p className="text-xs uppercase tracking-[0.08em] text-[#71717A] tabular-nums">
            {filtered.length} Pieces
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* S2: Sticky Left Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto scrollbar-minimal pr-2">
            {FilterPanel}
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {/* S3: Active Filter Chips + Density + Sort */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E5DF] pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 border border-[#E7E5DF] bg-white px-3 py-1.5 text-xs font-medium"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filters</span>
              </button>
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1.5 border border-[#E7E5DF] bg-white px-2.5 py-1 text-xs text-[#141416]"
                >
                  <span>{chip.label}</span>
                  <X className="h-3 w-3" />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <div className="hidden sm:flex items-center border border-[#E7E5DF] bg-white">
                <button
                  type="button"
                  onClick={() => setDensity(3)}
                  className={`px-2.5 py-1.5 text-xs ${density === 3 ? 'bg-[#141416] text-white' : 'text-[#52525B]'}`}
                >
                  3-Col
                </button>
                <button
                  type="button"
                  onClick={() => setDensity(4)}
                  className={`px-2.5 py-1.5 text-xs flex items-center gap-1 ${density === 4 ? 'bg-[#141416] text-white' : 'text-[#52525B]'}`}
                >
                  <LayoutGrid className="h-3 w-3" />
                  <span>4-Col</span>
                </button>
              </div>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-8 border border-[#E7E5DF] bg-white px-3 text-xs text-[#141416]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Newest</option>
                <option value="best_selling">Best Selling</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {/* S4: Apparel Product Grid */}
          {filtered.length === 0 ? (
            <div className="border border-[#E7E5DF] bg-white p-12 text-center space-y-3">
              <p className="text-sm text-[#52525B]">No garments match your current filter selection.</p>
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedGender('');
                  setSelectedSizes([]);
                  setSelectedColors([]);
                  setSelectedVendor('');
                  setFabricQuery('');
                  setInStockOnly(false);
                  setDiscountOnly(false);
                  setMaxPrice(15000);
                }}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-2 gap-4 sm:gap-6 ${
                density === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
              }`}
            >
              {filtered.slice(0, visibleCount).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {/* S5: Load More & Editorial Copy */}
          {visibleCount < filtered.length && (
            <div className="flex justify-center pt-4">
              <Button variant="outline" onClick={() => setVisibleCount((c) => c + 12)}>
                Load More Pieces ({filtered.length - visibleCount} remaining)
              </Button>
            </div>
          )}

          <div className="border-t border-[#E7E5DF] pt-8 text-xs text-[#71717A] leading-relaxed max-w-3xl">
            Every piece in the Rosher catalog is produced in small batches by vetted independent fashion houses. All garments are eligible for our 14-day complimentary size exchange.
          </div>
        </div>
      </div>

      <Drawer open={mobileFilterOpen} onClose={() => setMobileFilterOpen(false)} title="Filter Catalog" side="left">
        {FilterPanel}
      </Drawer>
    </div>
  );
}
