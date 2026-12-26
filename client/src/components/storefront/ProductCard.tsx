'use client';

import { useState } from 'react';
import Link from 'next/link';
import { m } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Price } from '@/components/ui/Price';
import { Badge } from '@/components/ui/Badge';
import { SafeImage } from '@/components/ui/SafeImage';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { apiFetch } from '@/lib/api';
import { DURATION, EASE_OUT_EXPO } from '@/lib/motion';
import { dispatchFlyToBag } from '@/components/motion/MotionPrimitives';
import { CurtainLink } from '@/components/motion/CurtainTransition';

export interface ProductCardData {
  id: string;
  slug: string;
  title: string;
  basePrice: string | number;
  compareAtPrice?: string | number | null;
  isFeatured?: boolean;
  vendor: {
    id?: string;
    storeName: string;
    slug: string;
  };
  images: Array<{ url: string; altText?: string | null }>;
  variants: Array<{
    id: string;
    colorName: string;
    colorHex: string;
    sizeLabel: string;
    stockQty: number;
    reservedQty: number;
    price?: string | number | null;
    salePrice?: string | number | null;
    priceOverride?: string | number | null;
  }>;
}

export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductCardData;
  priority?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUiStore((s) => s.openCart);

  const primaryImg = product.images[0]?.url || '/images/products/shirt-1.webp';
  const secondaryImg = product.images[1]?.url || primaryImg;
  const baseNum = Number(product.basePrice);
  const saleVariant = product.variants.find(
    (v) => v.salePrice !== null && v.salePrice !== undefined && Number(v.salePrice) > 0 && Number(v.salePrice) < Number(v.price ?? baseNum),
  );
  const price = saleVariant ? Number(saleVariant.salePrice) : baseNum;
  const compare = saleVariant
    ? Number(saleVariant.price ?? baseNum)
    : product.compareAtPrice
      ? Number(product.compareAtPrice)
      : null;
  const discountPct = compare && compare > price ? Math.round(((compare - price) / compare) * 100) : null;

  const uniqueSizes = Array.from(
    new Map(
      product.variants.map((v) => [
        v.sizeLabel,
        { variant: v, avail: Math.max(0, v.stockQty - v.reservedQty) },
      ]),
    ).values(),
  ).slice(0, 5);

  const handleQuickAdd = (
    e: React.MouseEvent,
    variant: ProductCardData['variants'][number],
  ) => {
    e.preventDefault();
    const avail = Math.max(0, variant.stockQty - variant.reservedQty);
    if (avail <= 0) return;
    dispatchFlyToBag(e.clientX, e.clientY);
    addItem({
      variantId: variant.id,
      productId: product.id,
      productSlug: product.slug,
      title: product.title,
      vendorId: product.vendor.id || product.vendor.slug,
      vendorName: product.vendor.storeName,
      vendorSlug: product.vendor.slug,
      colorName: variant.colorName,
      colorHex: variant.colorHex,
      sizeLabel: variant.sizeLabel,
      unitPrice: Number(variant.salePrice ?? variant.priceOverride ?? variant.price ?? product.basePrice),
      maxStock: avail,
      imageUrl: primaryImg,
      quantity: 1,
    });
    openCart();
  };

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    const next = !wishlisted;
    setWishlisted(next);
    try {
      const res = await apiFetch<{ saved: boolean }>('/customer/wishlist/toggle', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id }),
      });
      setWishlisted(res.saved);
    } catch {
      // Guest click keeps visual state only
    }
  };

  return (
    <article
      data-cursor="VIEW"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F4F3EE]">
        <CurtainLink
          href={`/product/${product.slug}`}
          label={product.title}
          className="block h-full w-full"
        >
          <SafeImage
            src={primaryImg}
            alt={product.title}
            fill
            priority={priority}
            sizes="(min-width:1280px) 24vw, (min-width:768px) 33vw, 50vw"
            className={`object-cover transition-transform duration-700 ease-out ${
              hovered ? 'scale-[1.04]' : 'scale-100'
            }`}
          />
          {secondaryImg !== primaryImg && (
            <SafeImage
              src={secondaryImg}
              alt={`${product.title} alternate view`}
              fill
              sizes="(min-width:1280px) 24vw, (min-width:768px) 33vw, 50vw"
              className={`object-cover transition-opacity duration-500 ${
                hovered ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </CurtainLink>

        <div className="absolute left-3 top-3 flex flex-col gap-1.5 pointer-events-none">
          {discountPct && <Badge variant="terracotta">-{discountPct}%</Badge>}
          {product.isFeatured && !discountPct && <Badge variant="pine">Archive</Badge>}
        </div>

        <m.button
          type="button"
          onClick={toggleWishlist}
          aria-label="Save to wishlist"
          whileTap={{ scale: 0.85 }}
          animate={wishlisted ? { scale: [1, 1.22, 1] } : { scale: 1 }}
          transition={{ duration: DURATION.ui, ease: EASE_OUT_EXPO }}
          className="absolute right-3 top-3 min-h-[44px] min-w-[44px] flex items-center justify-center bg-[#F5F4F0]/90 text-[#111111] hover:text-[#C84B31] transition-colors cursor-pointer"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#C84B31] text-[#C84B31]' : ''}`} />
        </m.button>

        {uniqueSizes.length > 0 && (
          <div
            data-cursor="QUICK ADD"
            className={`hidden md:flex absolute inset-x-0 bottom-0 bg-[#161A18]/92 text-[#F5F4F0] p-2.5 gap-1.5 justify-center transition-transform duration-200 ${
              hovered ? 'translate-y-0' : 'translate-y-full'
            }`}
          >
            {uniqueSizes.map(({ variant, avail }) => (
              <button
                key={variant.id}
                type="button"
                disabled={avail <= 0}
                onClick={(e) => handleQuickAdd(e, variant)}
                className="min-h-[36px] min-w-[38px] px-2 text-[12px] font-medium border border-[#3B423D] hover:bg-[#C84B31] hover:border-[#C84B31] disabled:opacity-35 transition-colors cursor-pointer"
              >
                {variant.sizeLabel}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="pt-4 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/stores/${product.vendor.slug}`}
            className="text-[13px] font-medium uppercase tracking-[0.1em] text-[#4A4A48] hover:text-[#1B3B2B] truncate"
          >
            {product.vendor.storeName}
          </Link>
        </div>

        <CurtainLink
          href={`/product/${product.slug}`}
          label={product.title}
          className="block text-[17px] font-medium leading-snug text-[#111111] hover:text-[#1B3B2B] transition-colors line-clamp-1"
        >
          {product.title}
        </CurtainLink>

        <div className="flex items-baseline gap-2.5">
          <Price amount={price} className="text-[16px] font-semibold text-[#111111]" />
          {compare && compare > price && (
            <Price amount={compare} className="text-[14px] line-through text-[#686865]" />
          )}
        </div>
      </div>
    </article>
  );
}
