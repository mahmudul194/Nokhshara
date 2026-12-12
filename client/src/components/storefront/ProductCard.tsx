'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Eye, Heart } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Price } from '@/components/ui/Price';
import { SafeImage } from '@/components/ui/SafeImage';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import type { ProductSummary } from '@/types/api';

export function ProductCard({
  product,
  indexLabel,
  showUnitsBar = false,
  priority = false,
}: {
  product: ProductSummary;
  indexLabel?: string;
  showUnitsBar?: boolean;
  priority?: boolean;
}) {
  const [selectedColor, setSelectedColor] = useState<string>(
    product.variants[0]?.colorName ?? '',
  );
  const [wishlisted, setWishlisted] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUiStore((s) => s.openCart);
  const openQuickView = useUiStore((s) => s.openQuickView);

  const primaryImg = product.images[0]?.url || '/images/products/shirt-1.webp';
  const secondaryImg = product.images[1]?.url || primaryImg;

  const uniqueColors = Array.from(
    new Map(product.variants.map((v) => [v.colorName, v])).values(),
  ).slice(0, 4);

  const activeVariants = product.variants.filter((v) => v.colorName === selectedColor);
  const firstVariant = activeVariants[0] || product.variants[0];

  const basePrice = Number(firstVariant?.price ?? product.basePrice);
  const salePrice = firstVariant?.salePrice ? Number(firstVariant.salePrice) : null;
  const discountPct =
    salePrice && salePrice < basePrice
      ? Math.round(((basePrice - salePrice) / basePrice) * 100)
      : null;

  const totalAvailable = product.variants.reduce(
    (sum, v) => sum + Math.max(0, v.stockQty - v.reservedQty),
    0,
  );

  const badges: Array<{ label: string; tone: 'crimson' | 'bronze' | 'ink' }> = [];
  if (discountPct) {
    badges.push({ label: `-${discountPct}%`, tone: 'crimson' });
  }
  if (product.isFeatured && badges.length < 2) {
    badges.push({ label: 'NEW', tone: 'bronze' });
  }

  const handleQuickSizeAdd = (sizeLabel: string) => {
    const target = activeVariants.find((v) => v.sizeLabel === sizeLabel) || firstVariant;
    if (!target) return;
    const avail = Math.max(0, target.stockQty - target.reservedQty);
    if (avail <= 0) return;

    addItem({
      variantId: target.id,
      productId: product.id,
      productSlug: product.slug,
      title: product.title,
      vendorId: product.vendor.id,
      vendorName: product.vendor.storeName,
      vendorSlug: product.vendor.slug,
      colorName: target.colorName,
      colorHex: target.colorHex,
      sizeLabel: target.sizeLabel,
      unitPrice: Number(target.salePrice ?? target.price),
      maxStock: avail,
      imageUrl: primaryImg,
      quantity: 1,
    });
    openCart();
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F4F3EF]">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <SafeImage
            src={primaryImg}
            alt={product.title}
            fill
            priority={priority}
            sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"
            className="object-cover transition-opacity duration-300 group-hover:opacity-0"
          />
          <SafeImage
            src={secondaryImg}
            alt={`${product.title} alternate view`}
            fill
            sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"
            className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        </Link>

        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5">
          {indexLabel && (
            <span className="text-[13px] font-medium tracking-[0.06em] text-[#141416] bg-white/90 px-2 py-0.5 tabular-nums">
              {indexLabel}
            </span>
          )}
          {badges.slice(0, 2).map((b) => (
            <Badge key={b.label} tone={b.tone}>
              {b.label}
            </Badge>
          ))}
        </div>

        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
          <button
            type="button"
            onClick={() => setWishlisted((w) => !w)}
            aria-label="Toggle wishlist"
            className="flex h-11 w-11 items-center justify-center bg-white text-[#141416] hover:bg-[#141416] hover:text-white transition-colors"
          >
            <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#9F1239] text-[#9F1239]' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => openQuickView(product.slug)}
            aria-label="Quick view"
            className="flex h-11 w-11 items-center justify-center bg-white text-[#141416] hover:bg-[#141416] hover:text-white transition-colors"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>

        {activeVariants.length > 0 && (
          <div className="hidden sm:block absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200 bg-white border border-[#E7E5DF] px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] uppercase tracking-[0.06em] text-[#71717A]">Quick Add</span>
              <div className="flex items-center gap-1 ml-auto">
                {activeVariants.slice(0, 5).map((v) => {
                  const oos = v.stockQty - v.reservedQty <= 0;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={oos}
                      onClick={() => handleQuickSizeAdd(v.sizeLabel)}
                      className={`h-8 min-w-8 px-2 text-[13px] font-medium transition-colors ${
                        oos
                          ? 'text-[#71717A] line-through opacity-50 cursor-not-allowed'
                          : 'text-[#141416] hover:bg-[#141416] hover:text-white'
                      }`}
                    >
                      {v.sizeLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/stores/${product.vendor.slug}`}
            className="text-[13px] sm:text-sm uppercase tracking-[0.06em] text-[#71717A] hover:text-[#8C6239] truncate"
          >
            {product.vendor.storeName}
          </Link>
          {totalAvailable > 0 && totalAvailable <= 5 && (
            <span className="text-[13px] font-medium text-[#92400E] tabular-nums">
              Only {totalAvailable} left
            </span>
          )}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="block text-base lg:text-lg font-medium text-[#141416] hover:text-[#8C6239] transition-colors truncate"
        >
          {product.title}
        </Link>

        <div className="flex items-center justify-between gap-2">
          <Price amount={salePrice ?? basePrice} compareAt={salePrice ? basePrice : null} className="text-base lg:text-lg" />
          {uniqueColors.length > 1 && (
            <div className="flex items-center gap-1.5">
              {uniqueColors.map((c) => (
                <button
                  key={c.colorName}
                  type="button"
                  onClick={() => setSelectedColor(c.colorName)}
                  aria-label={`Select color ${c.colorName}`}
                  style={{ backgroundColor: c.colorHex }}
                  className={`h-4 w-4 rounded-full border ${
                    selectedColor === c.colorName
                      ? 'border-[#141416] ring-1 ring-[#141416] ring-offset-1'
                      : 'border-[#E7E5DF]'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {showUnitsBar && (
          <div className="pt-1.5 space-y-1">
            <div className="h-1.5 w-full bg-[#E7E5DF] overflow-hidden">
              <div
                className="h-full bg-[#8C6239]"
                style={{ width: `${Math.min(100, Math.max(12, totalAvailable * 3))}%` }}
              />
            </div>
            <p className="text-[13px] text-[#71717A] tabular-nums">
              {totalAvailable} units remaining
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
