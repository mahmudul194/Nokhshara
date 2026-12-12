'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { LayoutGrid, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/ui/SafeImage';
import { Price } from '@/components/ui/Price';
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
  const [density, setDensity] = useState<3 | 4>(3);
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const vendors = useMemo(
    () => Array.from(new Map(initialProducts.map((p) => [p.vendor.slug, p.vendor])).values()),
    [initialProducts],
  );

  const filtered = useMemo(() => {
    const list = initialProducts.filter((p) => {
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
    <div className="space-y-7 text-base">
      <div className="space-y-3">
        <p className="kicker text-[#52525B]">Gender</p>
        <div className="flex flex-wrap gap-2">
          {GENDERS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGender(selectedGender === g ? '' : g)}
              className={`min-h-[44px] px-4 text-sm border ${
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

      <div className="space-y-3 border-t border-[#E7E5DF] pt-6">
        <p className="kicker text-[#52525B]">Size</p>
        <div className="grid grid-cols-3 gap-2">
          {SIZES.map((s) => {
            const active = selectedSizes.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggleArr(selectedSizes, s, setSelectedSizes)}
                className={`min-h-[44px] text-sm font-medium border ${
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

      <div className="space-y-3 border-t border-[#E7E5DF] pt-6">
        <p className="kicker text-[#52525B]">Color</p>
        <div className="flex flex-wrap gap-2.5">
          {COLORS.map((c) => {
            const active = selectedColors.includes(c.name);
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => toggleArr(selectedColors, c.name, setSelectedColors)}
                className={`flex min-h-[44px] items-center gap-2 border px-3 text-sm ${
                  active ? 'border-[#141416] bg-white font-medium' : 'border-[#E7E5DF] bg-white'
                }`}
              >
                <span className="h-3.5 w-3.5 rounded-full border border-[#E7E5DF]" style={{ backgroundColor: c.hex }} />
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 border-t border-[#E7E5DF] pt-6">
        <div className="flex items-center justify-between">
          <p className="kicker text-[#52525B]">Max Price</p>
          <span className="text-sm font-medium tabular-nums">৳{maxPrice.toLocaleString()}</span>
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

      <div className="space-y-3 border-t border-[#E7E5DF] pt-6">
        <p className="kicker text-[#52525B]">Fabric / Material</p>
        <input
          type="text"
          value={fabricQuery}
          onChange={(e) => setFabricQuery(e.target.value)}
          placeholder="Linen, Silk, Merino..."
          className="min-h-[48px] w-full border border-[#E7E5DF] bg-white px-4 text-base focus:border-[#141416] focus:outline-none"
        />
      </div>

      <div className="space-y-3 border-t border-[#E7E5DF] pt-6">
        <p className="kicker text-[#52525B]">Partner Brand</p>
        <select
          value={selectedVendor}
          onChange={(e) => setSelectedVendor(e.target.value)}
          className="min-h-[48px] w-full border border-[#E7E5DF] bg-white px-3 text-base"
        >
          <option value="">All Brands</option>
          {vendors.map((v) => (
            <option key={v.slug} value={v.slug}>
              {v.storeName}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3 border-t border-[#E7E5DF] pt-6 text-[15px]">
        <label className="flex items-center gap-3 cursor-pointer min-h-[44px]">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 accent-[#141416]"
          />
          <span>In-Stock Only</span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer min-h-[44px]">
          <input
            type="checkbox"
            checked={discountOnly}
            onChange={(e) => setDiscountOnly(e.target.checked)}
            className="h-4 w-4 accent-[#141416]"
          />
          <span>Flash &amp; Sale Items</span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="container-editorial py-12 lg:py-16 space-y-10">
      {/* S1: Collection Header */}
      <div className="border-b border-[#E7E5DF] pb-8 space-y-3">
        <div className="flex items-center gap-2 text-sm text-[#71717A]">
          <Link href="/" className="hover:text-[#141416]">Home</Link>
          <span>/</span>
          <span className="text-[#141416]">{title}</span>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-page-title font-semibold text-[#141416]">{title}</h1>
            <p className="text-editorial text-[#52525B] mt-2 max-w-2xl">{description}</p>
          </div>
          <p className="text-sm uppercase tracking-[0.08em] text-[#71717A] tabular-nums">
            {filtered.length} Pieces
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* S2: Sticky Left Filter Rail */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto scrollbar-minimal pr-3">
            {FilterPanel}
          </div>
        </aside>

        {/* Main Dense Editorial Grid */}
        <div className="lg:col-span-9 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E5DF] pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex min-h-[44px] items-center gap-2 border border-[#E7E5DF] bg-white px-4 text-sm font-medium"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filters</span>
              </button>
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[#E7E5DF] bg-white px-3.5 text-sm text-[#141416]"
                >
                  <span>{chip.label}</span>
                  <X className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <div className="hidden sm:flex items-center border border-[#E7E5DF] bg-white">
                <button
                  type="button"
                  onClick={() => setDensity(3)}
                  className={`min-h-[44px] px-3.5 text-sm ${density === 3 ? 'bg-[#141416] text-white' : 'text-[#52525B]'}`}
                >
                  3-Col
                </button>
                <button
                  type="button"
                  onClick={() => setDensity(4)}
                  className={`min-h-[44px] px-3.5 text-sm flex items-center gap-1.5 ${density === 4 ? 'bg-[#141416] text-white' : 'text-[#52525B]'}`}
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span>4-Col</span>
                </button>
              </div>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="min-h-[44px] border border-[#E7E5DF] bg-white px-4 text-sm text-[#141416]"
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

          {filtered.length === 0 ? (
            <div className="border border-[#E7E5DF] bg-white p-14 text-center space-y-4">
              <p className="text-base text-[#52525B]">No garments match your current filter selection.</p>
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
              className={`grid grid-cols-2 gap-6 lg:gap-8 ${
                density === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
              }`}
            >
              {filtered.slice(0, visibleCount).map((p, idx) => {
                // Every 5th product renders as a wide editorial feature tile on desktop
                const isFeatureTile = (idx + 1) % 5 === 0 && density === 3;
                if (isFeatureTile) {
                  return (
                    <Link
                      key={p.id}
                      href={`/product/${p.slug}`}
                      className="col-span-2 group grid grid-cols-1 sm:grid-cols-2 border border-[#E7E5DF] bg-white overflow-hidden"
                    >
                      <div className="relative aspect-[3/4] bg-[#F4F3EF]">
                        <SafeImage
                          src={p.images[0]?.url || '/images/products/shirt-1.webp'}
                          alt={p.title}
                          fill
                          sizes="(min-width:1024px) 33vw, 50vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-6 sm:p-8 flex flex-col justify-between">
                        <div className="space-y-2">
                          <p className="kicker text-[#8C6239]">FEATURED PIECE &bull; {p.vendor.storeName}</p>
                          <h3 className="font-display text-2xl font-semibold text-[#141416]">{p.title}</h3>
                          <p className="text-base text-[#52525B]">{p.fabricSpec}</p>
                        </div>
                        <div className="pt-6 flex items-center justify-between border-t border-[#E7E5DF]">
                          <Price amount={p.basePrice} className="text-lg font-semibold" />
                          <span className="text-sm uppercase tracking-[0.06em] underline underline-offset-4">
                            View Garment
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                }

                return <ProductCard key={p.id} product={p} priority={idx < 2} />;
              })}
            </div>
          )}

          {visibleCount < filtered.length && (
            <div className="flex justify-center pt-6">
              <Button variant="outline" size="lg" onClick={() => setVisibleCount((c) => c + 12)}>
                Load More Pieces ({filtered.length - visibleCount} remaining)
              </Button>
            </div>
          )}

          <div className="border-t border-[#E7E5DF] pt-8 text-base text-[#52525B] leading-relaxed max-w-3xl">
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
