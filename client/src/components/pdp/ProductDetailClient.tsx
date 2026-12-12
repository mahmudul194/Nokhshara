'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Heart, Minus, Plus, Ruler, Star, ZoomIn } from 'lucide-react';
import { Accordion } from '@/components/ui/Accordion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Price } from '@/components/ui/Price';
import { ProductCard } from '@/components/storefront/ProductCard';
import { apiFetch } from '@/lib/api';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import type { ProductSummary } from '@/types/api';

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
      shoulderCm: number;
      sleeveCm: number;
      lengthCm: number;
    }>;
  } | null;
  reviews: Array<{
    id: string;
    rating: number;
    fitFeedback: 'runs_small' | 'true_to_size' | 'runs_large';
    comment: string;
    photos: string[];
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

  const uniqueColors = Array.from(new Map(product.variants.map((v) => [v.colorName, v])).values());
  const [selectedColor, setSelectedColor] = useState(uniqueColors[0]?.colorName || '');
  const colorVariants = product.variants.filter((v) => v.colorName === selectedColor);
  const [selectedSize, setSelectedSize] = useState(colorVariants[0]?.sizeLabel || '');
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);

  const [zoomOpen, setZoomOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [photoReviewsOnly, setPhotoReviewsOnly] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewFit, setReviewFit] = useState<'runs_small' | 'true_to_size' | 'runs_large'>('true_to_size');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  const activeVariant =
    product.variants.find((v) => v.colorName === selectedColor && v.sizeLabel === selectedSize) ||
    colorVariants[0] ||
    product.variants[0];

  const available = activeVariant ? Math.max(0, activeVariant.stockQty - activeVariant.reservedQty) : 0;
  const basePrice = Number(activeVariant?.price ?? product.basePrice);
  const salePrice = activeVariant?.salePrice ? Number(activeVariant.salePrice) : null;
  const discountPct =
    salePrice && salePrice < basePrice ? Math.round(((basePrice - salePrice) / basePrice) * 100) : null;

  const images = product.images.length
    ? product.images
    : [{ id: 'fallback', colorName: null, url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&auto=format&fit=crop', sortOrder: 0 }];

  const handleAddToBag = (redirectCheckout = false) => {
    if (!activeVariant || available <= 0) return;
    addItem({
      variantId: activeVariant.id,
      productId: product.id,
      productSlug: product.slug,
      title: product.title,
      vendorId: product.vendor.id,
      vendorName: product.vendor.storeName,
      vendorSlug: product.vendor.slug,
      colorName: activeVariant.colorName,
      colorHex: activeVariant.colorHex,
      sizeLabel: activeVariant.sizeLabel,
      unitPrice: Number(activeVariant.salePrice ?? activeVariant.price),
      maxStock: available,
      imageUrl: images[0].url,
      quantity: qty,
    });
    if (redirectCheckout) {
      router.push('/checkout');
    } else {
      openCart();
    }
  };

  const totalFitVotes = Math.max(1, fitCounts.runs_small + fitCounts.true_to_size + fitCounts.runs_large);
  const fitScorePct = Math.round(
    ((fitCounts.true_to_size * 50 + fitCounts.runs_large * 100) / totalFitVotes),
  );

  const convertVal = (cm: number) => (unit === 'cm' ? `${cm} cm` : `${(cm / 2.54).toFixed(1)} in`);

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setReviewMsg('');
    try {
      await apiFetch(`/catalog/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          rating: reviewRating,
          fitFeedback: reviewFit,
          comment: reviewComment,
        }),
      });
      setReviewMsg('Review submitted.');
      setReviewModalOpen(false);
    } catch (err) {
      setReviewMsg(err instanceof Error ? err.message : 'Unable to submit review');
    }
  };

  const defaultMeasurements = product.sizeChart?.measurements?.length
    ? product.sizeChart.measurements
    : [
        { size: 'XS', chestCm: 96, waistCm: 84, shoulderCm: 43, sleeveCm: 61, lengthCm: 69 },
        { size: 'S', chestCm: 100, waistCm: 88, shoulderCm: 45, sleeveCm: 62, lengthCm: 71 },
        { size: 'M', chestCm: 106, waistCm: 94, shoulderCm: 47, sleeveCm: 64, lengthCm: 73 },
        { size: 'L', chestCm: 112, waistCm: 100, shoulderCm: 49, sleeveCm: 65, lengthCm: 75 },
        { size: 'XL', chestCm: 118, waistCm: 106, shoulderCm: 51, sleeveCm: 66, lengthCm: 77 },
      ];

  const filteredReviews = photoReviewsOnly
    ? product.reviews.filter((r) => Array.isArray(r.photos) && r.photos.length > 0)
    : product.reviews;

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-8 pb-28 md:pb-16 space-y-16">
      {/* S1: Breadcrumb + Clickable Vendor Attribution Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E5DF] pb-4">
        <div className="flex items-center gap-2 text-xs text-[#71717A]">
          <Link href="/" className="hover:text-[#141416]">Home</Link>
          <span>/</span>
          <Link href={`/collections/${product.category.slug}`} className="hover:text-[#141416]">
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-[#141416]">{product.title}</span>
        </div>

        <Link
          href={`/stores/${product.vendor.slug}`}
          className="inline-flex items-center gap-2 border border-[#E7E5DF] bg-white px-3 py-1.5 text-xs hover:border-[#141416] transition-colors"
        >
          <span className="text-[#71717A]">Sold by</span>
          <span className="font-medium text-[#141416]">{product.vendor.storeName}</span>
          <span className="text-[#8C6239] tabular-nums">{Number(product.vendor.ratingAvg || 4.8).toFixed(1)} ★</span>
        </Link>
      </div>

      {/* S2: Left Sticky Gallery + Right Buy Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:w-20 shrink-0">
            {images.map((img, i) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImgIdx(i)}
                className={`relative aspect-[3/4] w-16 sm:w-full shrink-0 border overflow-hidden bg-[#F4F3EF] ${
                  activeImgIdx === i ? 'border-[#141416]' : 'border-[#E7E5DF] opacity-70'
                }`}
              >
                <Image src={img.url} alt={`${product.title} ${i + 1}`} fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>

          <div className="relative flex-1 aspect-[3/4] bg-[#F4F3EF] overflow-hidden group">
            <Image
              src={images[activeImgIdx]?.url || images[0].url}
              alt={product.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label="Zoom image"
              className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center bg-white/90 text-[#141416] border border-[#E7E5DF]"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right Buy Box */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24 space-y-6">
            <div className="space-y-2 border-b border-[#E7E5DF] pb-5">
              <div className="flex items-center justify-between text-xs text-[#71717A]">
                <span className="uppercase tracking-[0.08em]">SKU: {activeVariant?.sku || 'N/A'}</span>
                <span className="inline-flex items-center gap-1 text-[#141416] tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-[#8C6239] text-[#8C6239]" />
                  {Number(product.ratingAvg || 4.8).toFixed(1)} ({product.reviewCount})
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#141416]">
                {product.title}
              </h1>
              <div className="flex items-center gap-3 pt-1">
                <Price amount={salePrice ?? basePrice} compareAt={salePrice ? basePrice : null} className="text-xl" />
                {discountPct && <Badge tone="crimson">-{discountPct}%</Badge>}
              </div>
            </div>

            {/* Color Swatches */}
            <div className="space-y-2.5">
              <p className="kicker text-[#52525B]">Color: {selectedColor}</p>
              <div className="flex items-center gap-2.5">
                {uniqueColors.map((c) => (
                  <button
                    key={c.colorName}
                    type="button"
                    onClick={() => {
                      setSelectedColor(c.colorName);
                      const firstForColor = product.variants.find((v) => v.colorName === c.colorName);
                      if (firstForColor) setSelectedSize(firstForColor.sizeLabel);
                    }}
                    aria-label={c.colorName}
                    style={{ backgroundColor: c.colorHex }}
                    className={`h-7 w-7 rounded-full border ${
                      selectedColor === c.colorName
                        ? 'ring-2 ring-[#141416] ring-offset-2 border-[#141416]'
                        : 'border-[#E7E5DF]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Size Matrix Pills + Size Guide */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="kicker text-[#52525B]">Size</p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#141416] underline underline-offset-4 hover:text-[#8C6239]"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {colorVariants.map((v) => {
                  const avail = v.stockQty - v.reservedQty;
                  const oos = avail <= 0;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={oos}
                      onClick={() => setSelectedSize(v.sizeLabel)}
                      className={`h-10 border text-xs font-medium transition-colors ${
                        selectedSize === v.sizeLabel
                          ? 'border-[#141416] bg-[#141416] text-white'
                          : 'border-[#E7E5DF] bg-white text-[#141416] hover:border-[#141416]'
                      } ${oos ? 'opacity-40 line-through cursor-not-allowed' : ''}`}
                    >
                      {v.sizeLabel}
                    </button>
                  );
                })}
              </div>
              {available > 0 && available <= 5 && (
                <p className="text-xs font-medium text-[#92400E] tabular-nums">
                  Final pieces — only {available} left in Size {selectedSize}
                </p>
              )}
            </div>

            {/* Qty + Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="flex h-11 items-center border border-[#E7E5DF] bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 text-[#52525B] hover:text-[#141416]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, available), q + 1))}
                    className="px-3 text-[#52525B] hover:text-[#141416]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Button
                  onClick={() => handleAddToBag(false)}
                  disabled={available <= 0}
                  className="flex-1 h-11"
                >
                  {available > 0 ? 'Add to Bag' : 'Out of Stock'}
                </Button>

                <button
                  type="button"
                  onClick={() => setWishlisted((w) => !w)}
                  aria-label="Add to wishlist"
                  className="flex h-11 w-11 items-center justify-center border border-[#E7E5DF] bg-white hover:border-[#141416]"
                >
                  <Heart className={`h-4 w-4 ${wishlisted ? 'fill-[#9F1239] text-[#9F1239]' : ''}`} />
                </button>
              </div>

              <Button
                variant="outline"
                onClick={() => handleAddToBag(true)}
                disabled={available <= 0}
                className="w-full h-11"
              >
                Buy Now
              </Button>
            </div>

            {/* S3: Collapsible Editorial Accordions */}
            <Accordion
              defaultOpenId="story"
              items={[
                {
                  id: 'story',
                  title: 'Product Story',
                  content: product.description,
                },
                {
                  id: 'fabric',
                  title: 'Fabric & GSM Specifications',
                  content: (
                    <div className="space-y-1">
                      <p>Material: {product.fabricSpec || '100% Natural Fiber'}</p>
                      {product.gsmWeight && <p>Weight: {product.gsmWeight} GSM</p>}
                      <p className="capitalize">Fit: {product.fitType}</p>
                    </div>
                  ),
                },
                {
                  id: 'care',
                  title: 'Wash & Care Instructions',
                  content: product.careNotes || 'Cold gentle machine wash or dry clean. Line dry in shade.',
                },
                {
                  id: 'shipping',
                  title: 'Shipping & 14-Day Size Exchange Guarantee',
                  content:
                    'Dispatched within 48 hours. Complimentary express shipping on orders over BDT 3,500. Free 14-day size exchange on unworn garments with tags.',
                },
              ]}
            />
          </div>
        </div>
      </div>

      {/* S4: Complete the Look */}
      {completeTheLook.length > 0 && (
        <section className="space-y-6 border-t border-[#E7E5DF] pt-12">
          <div>
            <p className="kicker text-[#8C6239]">COMPLETE THE LOOK</p>
            <h2 className="font-display text-2xl font-semibold text-[#141416] mt-1">
              Frequently Styled With
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {completeTheLook.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* S5: Verified Reviews & Fit Feedback Gauge */}
      <section className="space-y-8 border-t border-[#E7E5DF] pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="kicker text-[#8C6239]">VERIFIED COMMUNITY FEEDBACK</p>
            <h2 className="font-display text-2xl font-semibold text-[#141416] mt-1">
              Reviews &amp; Fit Profile ({product.reviews.length})
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-[#52525B] cursor-pointer">
              <input
                type="checkbox"
                checked={photoReviewsOnly}
                onChange={(e) => setPhotoReviewsOnly(e.target.checked)}
                className="accent-[#141416]"
              />
              <span>With Photos Only</span>
            </label>
            <Button variant="outline" size="sm" onClick={() => setReviewModalOpen(true)}>
              Write Review
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 border border-[#E7E5DF] bg-white p-6">
          <div className="md:col-span-4 space-y-2 border-b md:border-b-0 md:border-r border-[#E7E5DF] pb-4 md:pb-0 md:pr-6">
            <p className="font-display text-4xl font-semibold text-[#141416] tabular-nums">
              {Number(product.ratingAvg || 4.8).toFixed(1)}
            </p>
            <p className="text-xs text-[#71717A]">Based on {product.reviews.length} verified reviews</p>
          </div>

          <div className="md:col-span-8 space-y-3">
            <p className="kicker text-[#52525B]">Community Fit Feedback</p>
            <div className="relative h-2 w-full bg-[#F4F3EF] border border-[#E7E5DF]">
              <div
                className="absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 bg-[#141416]"
                style={{ left: `calc(${Math.min(96, Math.max(4, fitScorePct))}% - 7px)` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-[#71717A]">
              <span>Runs Small ({fitCounts.runs_small})</span>
              <span className="font-medium text-[#141416]">True to Size ({fitCounts.true_to_size})</span>
              <span>Runs Large ({fitCounts.runs_large})</span>
            </div>
          </div>
        </div>

        <div className="divide-y divide-[#E7E5DF] border-y border-[#E7E5DF] bg-white">
          {filteredReviews.length === 0 ? (
            <p className="p-6 text-sm text-[#71717A]">No reviews match the current filter.</p>
          ) : (
            filteredReviews.map((rev) => (
              <div key={rev.id} className="p-6 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#141416]">{rev.user.fullName}</span>
                  <span className="text-[#8C6239] tabular-nums">{rev.rating} / 5 ★</span>
                </div>
                <p className="text-xs uppercase tracking-[0.06em] text-[#71717A]">
                  Fit: {rev.fitFeedback.replace(/_/g, ' ')}
                </p>
                <p className="text-sm text-[#52525B]">{rev.comment}</p>
                {rev.vendorReply && (
                  <div className="mt-2 border-l-2 border-[#8C6239] pl-3 text-xs text-[#52525B]">
                    <span className="font-medium text-[#141416]">{product.vendor.storeName}:</span>{' '}
                    {rev.vendorReply}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* S6: You May Also Like */}
      {related.length > 0 && (
        <section className="space-y-6 border-t border-[#E7E5DF] pt-12">
          <div>
            <p className="kicker text-[#8C6239]">SIMILAR SILHOUETTES</p>
            <h2 className="font-display text-2xl font-semibold text-[#141416] mt-1">You May Also Like</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Add-to-Cart Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-[#E7E5DF] bg-white/95 backdrop-blur-xs px-4 py-3 md:hidden">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#141416] truncate">{product.title}</p>
          <Price amount={salePrice ?? basePrice} className="text-sm" />
        </div>
        <Button onClick={() => handleAddToBag(false)} disabled={available <= 0} size="md">
          {available > 0 ? `Add (${selectedSize})` : 'Out of Stock'}
        </Button>
      </div>

      {/* Size Guide Modal */}
      <Modal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} title="Garment Size Guide" maxWidthClass="max-w-xl">
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#52525B]">
              {product.sizeChart?.modelRef || 'Model is 5\'10" (178cm) wearing Size M'}
            </p>
            <div className="inline-flex border border-[#E7E5DF]">
              <button
                type="button"
                onClick={() => setUnit('cm')}
                className={`px-3 py-1 text-xs ${unit === 'cm' ? 'bg-[#141416] text-white' : 'text-[#52525B]'}`}
              >
                CM
              </button>
              <button
                type="button"
                onClick={() => setUnit('in')}
                className={`px-3 py-1 text-xs ${unit === 'in' ? 'bg-[#141416] text-white' : 'text-[#52525B]'}`}
              >
                INCH
              </button>
            </div>
          </div>
          <div className="overflow-x-auto border border-[#E7E5DF]">
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="bg-[#FAF9F6] border-b border-[#E7E5DF]">
                <tr>
                  <th className="p-3">Size</th>
                  <th className="p-3">Chest</th>
                  <th className="p-3">Waist</th>
                  <th className="p-3">Shoulder</th>
                  <th className="p-3">Sleeve</th>
                  <th className="p-3">Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5DF]">
                {defaultMeasurements.map((m) => (
                  <tr key={m.size}>
                    <td className="p-3 font-medium">{m.size}</td>
                    <td className="p-3">{convertVal(m.chestCm)}</td>
                    <td className="p-3">{convertVal(m.waistCm)}</td>
                    <td className="p-3">{convertVal(m.shoulderCm)}</td>
                    <td className="p-3">{convertVal(m.sleeveCm)}</td>
                    <td className="p-3">{convertVal(m.lengthCm)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Modal>

      {/* Zoom Modal */}
      <Modal open={zoomOpen} onClose={() => setZoomOpen(false)} title={product.title} maxWidthClass="max-w-3xl">
        <div className="relative aspect-[3/4] w-full bg-[#F4F3EF]">
          <Image src={images[activeImgIdx]?.url || images[0].url} alt={product.title} fill className="object-contain" />
        </div>
      </Modal>

      {/* Write Review Modal */}
      <Modal open={reviewModalOpen} onClose={() => setReviewModalOpen(false)} title="Write Verified Review">
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          {reviewMsg && <p className="text-xs text-[#9F1239]">{reviewMsg}</p>}
          <div className="space-y-1.5">
            <label className="block kicker text-[#52525B]">Rating</label>
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(Number(e.target.value))}
              className="h-10 w-full border border-[#E7E5DF] px-3 text-sm"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block kicker text-[#52525B]">How did it fit?</label>
            <select
              value={reviewFit}
              onChange={(e) => setReviewFit(e.target.value as 'runs_small' | 'true_to_size' | 'runs_large')}
              className="h-10 w-full border border-[#E7E5DF] px-3 text-sm"
            >
              <option value="runs_small">Runs Small</option>
              <option value="true_to_size">True to Size</option>
              <option value="runs_large">Runs Large</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block kicker text-[#52525B]">Comment</label>
            <textarea
              rows={4}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full border border-[#E7E5DF] p-3 text-sm focus:border-[#141416] focus:outline-none"
            />
          </div>
          <Button type="submit" className="w-full">Submit Review</Button>
        </form>
      </Modal>
    </div>
  );
}
