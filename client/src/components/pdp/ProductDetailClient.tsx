'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { AnimatePresence, m } from 'framer-motion';
import { Heart, Minus, Plus, Ruler, Star } from 'lucide-react';
import { DURATION, EASE_OUT_EXPO, SOFT_SPRING, useSharedInView } from '@/lib/motion';
import { ClipUp, FadeRise, SlideFromRight, StepStagger, dispatchFlyToBag } from '@/components/motion/MotionPrimitives';
import { Accordion } from '@/components/ui/Accordion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { SafeImage } from '@/components/ui/SafeImage';
import { ProductCard } from '@/components/storefront/ProductCard';
import { apiFetch } from '@/lib/api';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import type { ProductSummary } from '@/types/api';

const Modal = dynamic(() => import('@/components/ui/Modal').then((m) => m.Modal), { ssr: false });

interface DetailedProduct extends ProductSummary {
  description: string;
  gsmWeight?: number | null;
  careNotes?: string | null;
  sizeChart?: {
    name: string;
    modelRef?: string | null;
    measurements: Array<{
      size: string;
      chestCm: number;
      waistCm: number;
      lengthCm: number;
    }>;
  } | null;
  reviews?: Array<{
    id: string;
    rating: number;
    title?: string;
    body?: string;
    comment?: string;
    fitFeedback: string;
    isVerified: boolean;
    vendorReply?: string | null;
    createdAt: string;
    user: { fullName: string };
  }>;
}

export function ProductDetailClient({
  product,
  fitCounts,
  completeTheLook,
  related,
}: {
  product: DetailedProduct;
  fitCounts: { runs_small: number; true_to_size: number; runs_large: number };
  completeTheLook: ProductSummary[];
  related: ProductSummary[];
}) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUiStore((s) => s.openCart);

  const uniqueColors = Array.from(
    new Map(product.variants.map((v) => [v.colorName, { name: v.colorName, hex: v.colorHex }])).values(),
  );
  const [selectedColor, setSelectedColor] = useState(uniqueColors[0]?.name || '');
  const variantsForColor = product.variants.filter((v) => v.colorName === selectedColor);
  const [selectedVariantId, setSelectedVariantId] = useState(variantsForColor[0]?.id || product.variants[0]?.id || '');
  const activeVariant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

  const [qty, setQty] = useState(1);
  const [mobileImageIdx, setMobileImageIdx] = useState(0);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [wishlisted, setWishlisted] = useState(false);
  const [shakeSize, setShakeSize] = useState(false);
  const [sizeWarning, setSizeWarning] = useState(false);
  const { ref: fitRef, inView: fitInView } = useSharedInView<HTMLDivElement>();
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewFit, setReviewFit] = useState<'runs_small' | 'true_to_size' | 'runs_large'>('true_to_size');
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);

  const available = activeVariant ? Math.max(0, activeVariant.stockQty - activeVariant.reservedQty) : 0;
  const variantSale =
    activeVariant?.salePrice !== null && activeVariant?.salePrice !== undefined
      ? Number(activeVariant.salePrice)
      : null;
  const variantRegular = Number(activeVariant?.priceOverride ?? activeVariant?.price ?? product.basePrice);
  const activePrice = variantSale && variantSale > 0 && variantSale < variantRegular ? variantSale : variantRegular;
  const compareAt =
    variantSale && variantSale > 0 && variantSale < variantRegular
      ? variantRegular
      : product.compareAtPrice
        ? Number(product.compareAtPrice)
        : null;
  const discountPct = compareAt && compareAt > activePrice ? Math.round(((compareAt - activePrice) / compareAt) * 100) : null;

  const images = product.images.length
    ? product.images
    : [{ url: '/images/products/shirt-1.webp', altText: product.title }];

  const handleAdd = (e: React.MouseEvent, goCheckout = false) => {
    if (!activeVariant) {
      setShakeSize(true);
      setSizeWarning(true);
      setTimeout(() => setShakeSize(false), 450);
      return;
    }
    if (available <= 0) return;
    if (!goCheckout) {
      dispatchFlyToBag(e.clientX, e.clientY);
    }
    addItem({
      variantId: activeVariant.id,
      productId: product.id,
      productSlug: product.slug,
      title: product.title,
      vendorId: product.vendor.id || product.vendor.slug,
      vendorName: product.vendor.storeName,
      vendorSlug: product.vendor.slug,
      colorName: activeVariant.colorName,
      colorHex: activeVariant.colorHex,
      sizeLabel: activeVariant.sizeLabel,
      unitPrice: activePrice,
      maxStock: available,
      imageUrl: images[0].url,
      quantity: qty,
    });
    if (goCheckout) {
      router.push('/checkout');
    } else {
      openCart();
    }
  };

  const toggleWishlist = async () => {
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

  const submitReview = async (e: FormEvent) => {
    e.preventDefault();
    const comment = [reviewTitle.trim(), reviewBody.trim()].filter(Boolean).join(' — ');
    try {
      await apiFetch(`/catalog/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          rating: reviewRating,
          fitFeedback: reviewFit,
          comment,
        }),
      });
      setReviewMsg('Review submitted. Thank you for your feedback.');
      setReviewTitle('');
      setReviewBody('');
    } catch (err) {
      setReviewMsg(err instanceof Error ? err.message : 'Sign in as a verified buyer to submit a review.');
    }
  };

  const totalFit = fitCounts.runs_small + fitCounts.true_to_size + fitCounts.runs_large || 1;

  return (
    <div className="container-monolith py-10 lg:py-16 space-y-20 pb-28 md:pb-16">
      {/* Breadcrumb & Atelier Pill */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D2CFC5] pb-5">
        <div className="flex items-center gap-2 text-[13px] uppercase tracking-[0.14em] text-[#4A4A48]">
          <Link href="/" className="hover:text-[#111111]">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-[#111111]">Archive</Link>
          <span>/</span>
          <span className="text-[#111111]">{product.title}</span>
        </div>
        <Link
          href={`/stores/${product.vendor.slug}`}
          className="border border-[#D2CFC5] bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium hover:border-[#1B3B2B]"
        >
          Atelier: <span className="text-[#1B3B2B]">{product.vendor.storeName}</span>
        </Link>
      </div>

      {/* Main Split: Left Stacked Gallery + Right Sticky Buy Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Desktop Stacked Plates */}
        <div className="lg:col-span-7 space-y-6">
          <div className="lg:hidden space-y-3">
            <ClipUp immediate className="relative aspect-[3/4] bg-[#EAE8E1] overflow-hidden">
              <AnimatePresence mode="wait">
                <m.div
                  key={images[mobileImageIdx]?.url || images[0].url}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: DURATION.ui }}
                  className="relative h-full w-full"
                >
                  <SafeImage
                    src={images[mobileImageIdx]?.url || images[0].url}
                    alt={product.title}
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover"
                  />
                </m.div>
              </AnimatePresence>
            </ClipUp>
            <div className="grid grid-cols-4 gap-2">
              {images.map((img, i) => (
                <button
                  key={`${img.url}-${i}`}
                  type="button"
                  onClick={() => setMobileImageIdx(i)}
                  className={`relative aspect-[3/4] bg-[#EAE8E1] border ${
                    mobileImageIdx === i ? 'border-[#1B3B2B]' : 'border-transparent'
                  }`}
                >
                  <SafeImage src={img.url} alt="" fill sizes="100px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="hidden lg:grid grid-cols-1 gap-6">
            {images.map((img, i) =>
              i === 0 ? (
                <ClipUp
                  key={`${img.url}-${i}`}
                  immediate
                  className="relative aspect-[4/5] bg-[#EAE8E1] overflow-hidden group"
                >
                  <SafeImage
                    src={img.url}
                    alt={img.altText || `${product.title} plate ${i + 1}`}
                    fill
                    priority
                    sizes="55vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </ClipUp>
              ) : (
                <FadeRise
                  key={`${img.url}-${i}`}
                  className="relative aspect-[4/5] bg-[#EAE8E1] overflow-hidden group"
                >
                  <SafeImage
                    src={img.url}
                    alt={img.altText || `${product.title} plate ${i + 1}`}
                    fill
                    sizes="55vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </FadeRise>
              ),
            )}
          </div>
        </div>

        {/* Sticky Purchase Dossier */}
        <SlideFromRight className="lg:col-span-5 lg:sticky lg:top-28 border border-[#D2CFC5] bg-[#FFFFFF] p-7 sm:p-9 space-y-7">
          <div className="space-y-3 border-b border-[#D2CFC5] pb-6">
            <div className="flex items-center justify-between gap-4">
              <span className="kicker text-[#C84B31]">SKU: {activeVariant?.sku || 'ARCHIVE'}</span>
              {product.ratingCount ? (
                <span className="inline-flex items-center gap-1.5 text-[14px] tabular-nums text-[#4A4A48]">
                  <Star className="h-4 w-4 fill-[#C84B31] text-[#C84B31]" />
                  {Number(product.ratingAvg || 4.8).toFixed(1)} ({product.ratingCount})
                </span>
              ) : null}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl leading-[1.02] text-[#111111]">
              {product.title}
            </h1>
            <div className="flex items-baseline gap-3 pt-1">
              <Price amount={activePrice} className="text-2xl font-semibold text-[#1B3B2B]" />
              {compareAt && compareAt > activePrice && (
                <Price amount={compareAt} className="text-base line-through text-[#686865]" />
              )}
              {discountPct && <Badge variant="terracotta">-{discountPct}%</Badge>}
            </div>
          </div>

          {/* Color Selector */}
          <div className="space-y-3">
            <p className="kicker text-[#4A4A48]">Color: {selectedColor}</p>
            <div className="flex flex-wrap gap-3">
              {uniqueColors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => {
                    setSelectedColor(c.name);
                    const first = product.variants.find((v) => v.colorName === c.name);
                    if (first) setSelectedVariantId(first.id);
                  }}
                  aria-label={c.name}
                  className={`h-10 w-10 rounded-full border-2 p-0.5 cursor-pointer ${
                    selectedColor === c.name ? 'border-[#1B3B2B]' : 'border-[#D2CFC5]'
                  }`}
                >
                  <span className="block h-full w-full rounded-full" style={{ backgroundColor: c.hex }} />
                </button>
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="kicker text-[#4A4A48]">Size</p>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1B3B2B] underline underline-offset-4 cursor-pointer"
              >
                <Ruler className="h-4 w-4" /> Size Guide
              </button>
            </div>
            <m.div
              animate={shakeSize ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
              className="grid grid-cols-4 gap-2"
            >
              {variantsForColor.map((v) => {
                const avail = Math.max(0, v.stockQty - v.reservedQty);
                const selected = v.id === activeVariant?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={avail <= 0}
                    onClick={() => {
                      setSelectedVariantId(v.id);
                      setSizeWarning(false);
                    }}
                    className={`min-h-[48px] border text-[15px] font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#1B3B2B] bg-[#1B3B2B] text-[#F5F4F0]'
                        : 'border-[#D2CFC5] bg-[#F5F4F0] text-[#111111] hover:border-[#111111]'
                    } disabled:opacity-40`}
                  >
                    {v.sizeLabel}
                  </button>
                );
              })}
            </m.div>
            {sizeWarning && <p className="text-[14px] text-[#B71C1C]">Please select a size first.</p>}
            <p className="text-[14px] text-[#4A4A48]">
              {available > 0 ? `${available} available in studio stock` : 'Currently out of stock'}
            </p>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex gap-3">
              <div className="inline-flex items-center border border-[#D2CFC5] bg-[#F5F4F0]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="min-h-[48px] w-12 flex items-center justify-center"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-[15px] font-medium tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(available || 1, q + 1))}
                  aria-label="Increase quantity"
                  className="min-h-[48px] w-12 flex items-center justify-center"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button
                variant="primary"
                className="flex-1"
                disabled={available <= 0}
                onClick={(e) => handleAdd(e, false)}
              >
                Add to Bag
              </Button>
              <m.button
                type="button"
                whileTap={{ scale: 0.85 }}
                animate={wishlisted ? { scale: [1, 1.2, 1] } : { scale: 1 }}
                transition={{ duration: DURATION.ui, ease: EASE_OUT_EXPO }}
                onClick={toggleWishlist}
                aria-label="Wishlist"
                className="min-h-[48px] min-w-[48px] border border-[#D2CFC5] flex items-center justify-center hover:border-[#1B3B2B] cursor-pointer"
              >
                <Heart className={`h-5 w-5 ${wishlisted ? 'fill-[#C84B31] text-[#C84B31]' : ''}`} />
              </m.button>
            </div>
            <Button
              variant="outline"
              className="w-full"
              disabled={available <= 0}
              onClick={(e) => handleAdd(e, true)}
            >
              Buy Now
            </Button>
          </div>

          <Accordion
            defaultOpenId="details"
            items={[
              {
                id: 'details',
                title: 'Garment Notes & Provenance',
                content: product.description,
              },
              {
                id: 'fabric',
                title: 'Fabric & Care Specification',
                content: `${product.fabricSpec || 'Natural textile blend'}${product.gsmWeight ? ` · ${product.gsmWeight} GSM` : ''}. ${product.careNotes || 'Cold gentle wash, dry in shade.'}`,
              },
              {
                id: 'shipping',
                title: 'Dispatch, 7-Day Returns & 14-Day Exchange',
                content: 'Ships within 48 hours directly from the studio. Protected by escrow for 7 days post-delivery plus 14-day size exchange.',
              },
            ]}
          />
        </SlideFromRight>
      </div>

      {/* Complete the Look */}
      {completeTheLook.length > 0 && (
        <section className="border-t border-[#D2CFC5] pt-14 space-y-8">
          <div>
            <p className="kicker text-[#C84B31]">Styling Pairing</p>
            <h2 className="text-section-title mt-2">Complete the Look</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {completeTheLook.slice(0, 4).map((p, idx) => (
              <StepStagger key={p.id} index={idx} columns={4}>
                <ProductCard product={p} />
              </StepStagger>
            ))}
          </div>
        </section>
      )}

      {/* Fit Feedback & Reviews */}
      <section className="border-t border-[#D2CFC5] pt-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="kicker text-[#1B3B2B]">Client Ledger</p>
            <h2 className="font-display text-4xl mt-2">Fit & Reviews</h2>
          </div>

          <div ref={fitRef} className="border border-[#D2CFC5] bg-[#FFFFFF] p-6 space-y-4">
            <p className="kicker text-[#4A4A48]">Fit Consensus</p>
            {[
              { label: 'Runs Small', count: fitCounts.runs_small },
              { label: 'True to Size', count: fitCounts.true_to_size },
              { label: 'Runs Large', count: fitCounts.runs_large },
            ].map((row) => (
              <div key={row.label} className="space-y-1">
                <div className="flex justify-between text-[14px]">
                  <span>{row.label}</span>
                  <span className="tabular-nums text-[#4A4A48]">
                    {Math.round((row.count / totalFit) * 100)}%
                  </span>
                </div>
                <div className="h-1.5 bg-[#EAE8E1] overflow-hidden">
                  <m.div
                    initial={{ scaleX: 0 }}
                    animate={fitInView ? { scaleX: row.count / totalFit } : { scaleX: 0 }}
                    transition={{ duration: DURATION.section, ease: EASE_OUT_EXPO }}
                    style={{ transformOrigin: 'left' }}
                    className="h-full w-full bg-[#1B3B2B]"
                  />
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={submitReview} className="border border-[#D2CFC5] bg-[#FFFFFF] p-6 space-y-4">
            <p className="kicker text-[#111111]">Leave a Review</p>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="min-h-[48px] border border-[#D2CFC5] px-3 text-[15px]"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Stars</option>
                ))}
              </select>
              <select
                value={reviewFit}
                onChange={(e) => setReviewFit(e.target.value as typeof reviewFit)}
                className="min-h-[48px] border border-[#D2CFC5] px-3 text-[15px]"
              >
                <option value="true_to_size">True to Size</option>
                <option value="runs_small">Runs Small</option>
                <option value="runs_large">Runs Large</option>
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Headline"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              className="w-full min-h-[48px] border border-[#D2CFC5] px-4 text-[15px]"
            />
            <textarea
              required
              rows={3}
              placeholder="Share fabric feel, drape, and sizing..."
              value={reviewBody}
              onChange={(e) => setReviewBody(e.target.value)}
              className="w-full border border-[#D2CFC5] p-4 text-[15px]"
            />
            <Button type="submit" variant="primary" className="w-full">Submit Review</Button>
            {reviewMsg && <p className="text-[14px] text-[#1B3B2B]">{reviewMsg}</p>}
          </form>
        </div>

        <div className="lg:col-span-7 divide-y divide-[#D2CFC5] border-t border-[#D2CFC5]">
          {(product.reviews || []).length === 0 ? (
            <p className="py-10 text-[16px] text-[#4A4A48]">No client reviews recorded yet.</p>
          ) : (
            (product.reviews || []).map((r) => (
              <div key={r.id} className="py-6 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[16px]">{r.user.fullName}</span>
                  <span className="text-[14px] tabular-nums text-[#C84B31]">{r.rating} / 5</span>
                </div>
                {r.title && <p className="text-[17px] font-medium text-[#111111]">{r.title}</p>}
                <p className="text-[15px] text-[#4A4A48] leading-relaxed">{r.comment || r.body}</p>
                {r.vendorReply && (
                  <p className="mt-2 border-l-2 border-[#1B3B2B] pl-3 text-[14px] text-[#1B3B2B]">
                    Studio reply: {r.vendorReply}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="border-t border-[#D2CFC5] pt-14 space-y-8">
          <h2 className="text-section-title">Related Archive</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {related.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#D2CFC5] bg-[#F5F4F0] p-4 flex items-center justify-between gap-4 md:hidden">
        <div>
          <p className="text-[13px] text-[#4A4A48] truncate max-w-[140px]">{product.title}</p>
          <Price amount={activePrice} className="text-[17px] font-semibold text-[#1B3B2B]" />
        </div>
        <Button variant="primary" disabled={available <= 0} onClick={(e) => handleAdd(e, false)}>
          Add to Bag
        </Button>
      </div>

      {/* Size Guide Modal */}
      <Modal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} title="Garment Size Guide">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-[15px] text-[#4A4A48]">
              {product.sizeChart?.modelRef || 'Model is 180 cm and wears Size M.'}
            </p>
            <div className="flex border border-[#D2CFC5]">
              {(['cm', 'in'] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnit(u)}
                  className={`px-3 py-1.5 text-[13px] uppercase cursor-pointer ${
                    unit === u ? 'bg-[#1B3B2B] text-[#F5F4F0]' : 'bg-[#FFFFFF]'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <table className="w-full border border-[#D2CFC5] text-left">
            <thead className="bg-[#EAE8E1] border-b border-[#D2CFC5]">
              <tr>
                <th className="p-3 text-[13px] uppercase">Size</th>
                <th className="p-3 text-[13px] uppercase">Chest ({unit})</th>
                <th className="p-3 text-[13px] uppercase">Waist ({unit})</th>
                <th className="p-3 text-[13px] uppercase">Length ({unit})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D2CFC5] bg-[#FFFFFF]">
              {(product.sizeChart?.measurements || [
                { size: 'S', chestCm: 98, waistCm: 84, lengthCm: 70 },
                { size: 'M', chestCm: 104, waistCm: 90, lengthCm: 72 },
                { size: 'L', chestCm: 110, waistCm: 96, lengthCm: 74 },
              ]).map((row) => {
                const factor = unit === 'in' ? 1 / 2.54 : 1;
                return (
                  <tr key={row.size}>
                    <td className="p-3 font-medium">{row.size}</td>
                    <td className="p-3 tabular-nums">{(row.chestCm * factor).toFixed(1)}</td>
                    <td className="p-3 tabular-nums">{(row.waistCm * factor).toFixed(1)}</td>
                    <td className="p-3 tabular-nums">{(row.lengthCm * factor).toFixed(1)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  );
}
