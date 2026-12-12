'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, m } from 'framer-motion';
import { LayoutGrid, SlidersHorizontal, X } from 'lucide-react';
import { DURATION, EASE_OUT_EXPO, STAGGER } from '@/lib/motion';
import { ProductCard } from '@/components/storefront/ProductCard';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/ui/SafeImage';
import { Price } from '@/components/ui/Price';
import { ExpandTarget } from '@/components/motion/ExpandTransition';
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
  heroImage,
}: {
  title: string;
  description: string;
  initialProducts: ProductSummary[];
  initialCategory?: string;
  initialQuery?: string;
  heroImage?: string;
}) {
  const [selectedGender, setSelectedGender] = useState<string>('');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<number>(20000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<'featured' | 'newest' | 'price_asc' | 'price_desc'>('featured');
  const [density, setDensity] = useState<2 | 4>(4);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleSize = (sz: string) =>
    setSelectedSizes((prev) => (prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]));

  const filtered = useMemo(() => {
    const list = initialProducts.filter((p) => {
      if (initialCategory && p.category?.slug && p.category.slug !== initialCategory) {
        // Also allow gender-based collection slugs
        if (!['men', 'women', 'kids'].includes(initialCategory.toLowerCase())) return false;
      }
      if (initialQuery) {
        const q = initialQuery.toLowerCase();
        if (
          !p.title.toLowerCase().includes(q) &&
          !p.vendor.storeName.toLowerCase().includes(q) &&
          !(p.fabricSpec || '').toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      if (selectedGender && p.gender?.toLowerCase() !== selectedGender.toLowerCase()) return false;
      if (Number(p.basePrice) > maxPrice) return false;
      if (selectedSizes.length > 0) {
        const hasSize = p.variants.some((v) => selectedSizes.includes(v.sizeLabel));
        if (!hasSize) return false;
      }
      if (selectedColor) {
        const hasColor = p.variants.some(
          (v) => v.colorName.toLowerCase() === selectedColor.toLowerCase(),
        );
        if (!hasColor) return false;
      }
      if (inStockOnly) {
        const avail = p.variants.some((v) => v.stockQty - v.reservedQty > 0);
        if (!avail) return false;
      }
      return true;
    });

    if (sort === 'price_asc') list.sort((a, b) => Number(a.basePrice) - Number(b.basePrice));
    if (sort === 'price_desc') list.sort((a, b) => Number(b.basePrice) - Number(a.basePrice));
    return list;
  }, [
    initialProducts,
    initialCategory,
    initialQuery,
    selectedGender,
    selectedSizes,
    selectedColor,
    maxPrice,
    inStockOnly,
    sort,
  ]);

  const activeChips = [
    selectedGender ? { label: selectedGender, clear: () => setSelectedGender('') } : null,
    selectedColor ? { label: selectedColor, clear: () => setSelectedColor('') } : null,
    ...selectedSizes.map((s) => ({ label: `Size ${s}`, clear: () => toggleSize(s) })),
    inStockOnly ? { label: 'In Stock', clear: () => setInStockOnly(false) } : null,
  ].filter(Boolean) as Array<{ label: string; clear: () => void }>;

  const FilterBody = () => (
    <div className="space-y-8">
      <div className="space-y-3">
        <p className="kicker text-[#1B3B2B]">01 / Gender</p>
        <div className="grid grid-cols-2 gap-2">
          {GENDERS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGender(selectedGender === g ? '' : g)}
              className={`min-h-[44px] border px-3 text-[14px] font-medium transition-colors cursor-pointer ${
                selectedGender === g
                  ? 'border-[#1B3B2B] bg-[#1B3B2B] text-[#F5F4F0]'
                  : 'border-[#D2CFC5] bg-[#FFFFFF] text-[#111111] hover:border-[#111111]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 border-t border-[#D2CFC5] pt-6">
        <p className="kicker text-[#1B3B2B]">02 / Size</p>
        <div className="grid grid-cols-3 gap-2">
          {SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => toggleSize(sz)}
              className={`min-h-[44px] border text-[14px] font-medium transition-colors cursor-pointer ${
                selectedSizes.includes(sz)
                  ? 'border-[#1B3B2B] bg-[#1B3B2B] text-[#F5F4F0]'
                  : 'border-[#D2CFC5] bg-[#FFFFFF] text-[#111111] hover:border-[#111111]'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 border-t border-[#D2CFC5] pt-6">
        <p className="kicker text-[#1B3B2B]">03 / Tone</p>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button
              key={c.name}
              type="button"
              onClick={() => setSelectedColor(selectedColor === c.name ? '' : c.name)}
              className={`min-h-[44px] px-3 border inline-flex items-center gap-2 text-[14px] cursor-pointer ${
                selectedColor === c.name
                  ? 'border-[#1B3B2B] bg-[#EAE8E1] font-medium'
                  : 'border-[#D2CFC5] bg-[#FFFFFF]'
              }`}
            >
              <span
                className="h-3.5 w-3.5 rounded-full border border-[#D2CFC5]"
                style={{ backgroundColor: c.hex }}
              />
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 border-t border-[#D2CFC5] pt-6">
        <div className="flex justify-between items-center">
          <p className="kicker text-[#1B3B2B]">04 / Max Price</p>
          <Price amount={maxPrice} className="text-[14px] font-medium" />
        </div>
        <input
          type="range"
          min={1000}
          max={20000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#1B3B2B]"
        />
      </div>

      <label className="flex items-center gap-3 border-t border-[#D2CFC5] pt-6 cursor-pointer min-h-[44px]">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="h-4 w-4 accent-[#1B3B2B]"
        />
        <span className="text-[15px] text-[#111111]">In-stock pieces only</span>
      </label>
    </div>
  );

  return (
    <div className="container-monolith py-12 lg:py-16 space-y-10">
      {/* Optional Collection Hero Image for Card-to-Page Expand */}
      {heroImage && initialCategory && (
        <ExpandTarget
          href={`/collections/${initialCategory}`}
          className="relative aspect-[21/8] min-h-[220px] w-full overflow-hidden bg-[#EAE8E1]"
        >
          <SafeImage
            src={heroImage}
            alt={title}
            fill
            priority
            sizes="(min-width:1280px) 1360px, 100vw"
            className="object-cover"
          />
        </ExpandTarget>
      )}

      {/* Header */}
      <div className="border-b border-[#D2CFC5] pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-[13px] uppercase tracking-[0.14em] text-[#4A4A48]">
            <Link href="/" className="hover:text-[#111111]">Home</Link>
            <span>/</span>
            <span className="text-[#111111]">{title}</span>
          </div>
          <h1 className="text-page-title text-[#111111]">{title}</h1>
          <p className="text-editorial-lead max-w-2xl">{description}</p>
        </div>
        <p className="kicker text-[#1B3B2B] tabular-nums">{filtered.length} PIECES</p>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D2CFC5] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </Button>
          <AnimatePresence>
            {activeChips.map((chip) => (
              <m.button
                key={chip.label}
                type="button"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: DURATION.micro }}
                onClick={chip.clear}
                className="min-h-[40px] px-3 bg-[#1B3B2B] text-[#F5F4F0] text-[13px] inline-flex items-center gap-2 cursor-pointer"
              >
                {chip.label} <X className="h-3.5 w-3.5" />
              </m.button>
            ))}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-3 ml-auto">
          <div className="hidden md:flex border border-[#D2CFC5] bg-[#FFFFFF]">
            <button
              type="button"
              onClick={() => setDensity(2)}
              className={`min-h-[44px] px-4 text-[14px] font-medium cursor-pointer ${
                density === 2 ? 'bg-[#1B3B2B] text-[#F5F4F0]' : 'text-[#4A4A48]'
              }`}
            >
              2-Col Editorial
            </button>
            <button
              type="button"
              onClick={() => setDensity(4)}
              className={`min-h-[44px] px-4 text-[14px] font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                density === 4 ? 'bg-[#1B3B2B] text-[#F5F4F0]' : 'text-[#4A4A48]'
              }`}
            >
              <LayoutGrid className="h-4 w-4" /> 4-Col
            </button>
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sort products"
            className="min-h-[44px] border border-[#D2CFC5] bg-[#FFFFFF] px-4 text-[14px] text-[#111111]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Main Split: Sticky Left Rail + Asymmetric Editorial Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 border border-[#D2CFC5] bg-[#FFFFFF] p-6">
            <FilterBody />
          </div>
        </aside>

        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="border border-[#D2CFC5] bg-[#FFFFFF] py-20 text-center space-y-4">
              <p className="font-display text-3xl text-[#111111]">No matching garments</p>
              <p className="text-[15px] text-[#4A4A48]">Adjust or clear your filters to inspect the archive.</p>
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedGender('');
                  setSelectedSizes([]);
                  setSelectedColor('');
                  setMaxPrice(20000);
                  setInStockOnly(false);
                }}
              >
                Reset All Filters
              </Button>
            </div>
          ) : (
            <div
              className={`grid gap-x-6 gap-y-12 ${
                density === 2 ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-3'
              }`}
            >
              {filtered.map((product, idx) => (
                <m.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: DURATION.ui,
                    delay: idx < 8 ? idx * STAGGER.list : 0,
                    ease: EASE_OUT_EXPO,
                  }}
                  className={idx > 0 && idx % 6 === 5 && density === 4 ? 'md:col-span-2' : ''}
                >
                  {idx > 0 && idx % 6 === 5 && density === 4 ? (
                    <Link
                      href={`/product/${product.slug}`}
                      data-cursor="VIEW"
                      className="grid grid-cols-1 md:grid-cols-2 border border-[#D2CFC5] bg-[#FFFFFF] h-full group overflow-hidden"
                    >
                      <div className="relative aspect-[3/4] bg-[#EAE8E1] overflow-hidden">
                        <SafeImage
                          src={product.images[0]?.url || '/images/products/coat-1.webp'}
                          alt={product.title}
                          fill
                          sizes="(min-width:768px) 36vw, 100vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="p-6 flex flex-col justify-between">
                        <div>
                          <p className="kicker text-[#C84B31]">Featured Plate</p>
                          <h3 className="font-display text-3xl text-[#111111] mt-2">{product.title}</h3>
                          <p className="text-[15px] text-[#4A4A48] mt-3">{product.vendor.storeName}</p>
                        </div>
                        <Price amount={product.basePrice} className="text-xl font-semibold text-[#1B3B2B]" />
                      </div>
                    </Link>
                  ) : (
                    <ProductCard product={product} priority={idx < 2} />
                  )}
                </m.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Drawer open={mobileFiltersOpen} onClose={() => setMobileFiltersOpen(false)} title="Filter Archive" side="left">
        <FilterBody />
      </Drawer>
    </div>
  );
}
