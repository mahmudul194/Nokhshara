'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Heart, Minus, Plus, Ruler, Star, ZoomIn } from 'lucide-react';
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
  const [zoomSrc, setZoomSrc] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);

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
    : [{ id: 'fallback', colorName: null, url: '/images/products/shirt-1.webp', sortOrder: 0 }];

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
    (fitCounts.true_to_size * 50 + fitCounts.runs_large * 100) / totalFitVotes,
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
    <div className="container-editorial py-10 pb-28 md:pb-20 space-y-20">
      {/* S1: Breadcrumb + Vendor Pill */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E5DF] pb-5">
        <div className="flex items-center gap-2 text-sm text-[#71717A]">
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
          className="inline-flex min-h-[44px] items-center gap-2.5 border border-[#E7E5DF] bg-white px-4 text-sm hover:border-[#141416] transition-colors"
        >
          <span className="text-[#71717A]">Sold by</span>
          <span className="font-medium text-[#141416]">{product.vendor.storeName}</span>
          <span className="text-[#8C6239] tabular-nums">{Number(product.vendor.ratingAvg || 4.8).toFixed(1)} ★</span>
        </Link>
      </div>

      {/* S2: Stacked Full-Height Gallery (Desktop) / Snap Swipe (Mobile) + Sticky Buy Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
          {/* Mobile swipeable gallery */}
          <div className="flex lg:hidden gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-minimal">
            {images.map((img, i) => (
              <div
                key={img.id}
                className="relative aspect-[3/4] w-[85vw] shrink-0 snap-center bg-[#F4F3EF]"
              >
                <SafeImage
                  src={img.url}
                  alt={`${product.title} ${i + 1}`}
                  fill
                  priority={i === 0}
                  sizes="85vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>

          {/* Desktop stacked full-height portrait images */}
          <div className="hidden lg:flex flex-col gap-6">
            {images.map((img, i) => (
              <div key={img.id} className="relative aspect-[3/4] w-full bg-[#F4F3EF] overflow-hidden">
                <SafeImage
                  src={img.url}
                  alt={`${product.title} view ${i + 1}`}
                  fill
                  priority={i === 0}
                  sizes="(min-width:1024px) 55vw, 100vw"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => setZoomSrc(img.url)}
                  aria-label="Zoom image"
                  className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center bg-white text-[#141416] border border-[#E7E5DF]"
                >
                  <ZoomIn className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28 space-y-7">
            <div className="space-y-3 border-b border-[#E7E5DF] pb-6">
              <div className="flex items-center justify-between text-sm text-[#71717A]">
                <span className="uppercase tracking-[0.06em]">SKU: {activeVariant?.sku || 'N/A'}</span>
                <span className="inline-flex items-center gap-1.5 text-[#141416] tabular-nums">
                  <Star className="h-4 w-4 fill-[#8C6239] text-[#8C6239]" />
                  {Number(product.ratingAvg || 4.8).toFixed(1)} ({product.reviewCount})
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#141416] leading-tight">
                {product.title}
              </h1>
              <div className="flex items-center gap-3 pt-2">
                <Price amount={salePrice ?? basePrice} compareAt={salePrice ? basePrice : null} className="text-2xl" />
                {discountPct && <Badge tone="crimson">-{discountPct}%</Badge>}
              </div>
            </div>

            {/* Color Swatches */}
            <div className="space-y-3">
              <p className="kicker text-[#52525B]">Color: {selectedColor}</p>
              <div className="flex items-center gap-3">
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
                    className={`h-9 w-9 rounded-full border ${
                      selectedColor === c.colorName
                        ? 'ring-2 ring-[#141416] ring-offset-2 border-[#141416]'
                        : 'border-[#E7E5DF]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Strong Size Selector */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="kicker text-[#52525B]">Size</p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[#141416] underline underline-offset-4 hover:text-[#8C6239]"
                >
                  <Ruler className="h-4 w-4" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2.5">
                {colorVariants.map((v) => {
                  const avail = v.stockQty - v.reservedQty;
                  const oos = avail <= 0;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={oos}
                      onClick={() => setSelectedSize(v.sizeLabel)}
                      className={`min-h-[48px] border text-[15px] font-medium transition-colors ${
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
                <p className="text-sm font-medium text-[#92400E] tabular-nums">
                  Final pieces — only {available} left in Size {selectedSize}
                </p>
              )}
            </div>

            {/* Qty + Actions */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="flex min-h-[52px] items-center border border-[#E7E5DF] bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-4 text-[#52525B] hover:text-[#141416]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-base tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, available), q + 1))}
                    className="px-4 text-[#52525B] hover:text-[#141416]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Button
                  onClick={() => handleAddToBag(false)}
                  disabled={available <= 0}
                  className="flex-1"
                  size="lg"
                >
                  {available > 0 ? 'Add to Bag' : 'Out of Stock'}
                </Button>

                <button
                  type="button"
                  onClick={() => setWishlisted((w) => !w)}
                  aria-label="Add to wishlist"
                  className="flex h-[54px] w-[54px] items-center justify-center border border-[#E7E5DF] bg-white hover:border-[#141416]"
                >
                  <Heart className={`h-5 w-5 ${wishlisted ? 'fill-[#9F1239] text-[#9F1239]' : ''}`} />
                </button>
              </div>

              <Button
                variant="outline"
                onClick={() => handleAddToBag(true)}
                disabled={available <= 0}
                className="w-full"
                size="lg"
              >
                Buy Now
              </Button>
            </div>

            {/* S3: Accordions */}
            <Accordion
              defaultOpenId="story"
              items={[
                { id: 'story', title: 'Product Story', content: product.description },
                {
                  id: 'fabric',
                  title: 'Fabric & GSM Specifications',
                  content: (
                    <div className="space-y-1.5">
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
        <section className="space-y-8 border-t border-[#E7E5DF] pt-14">
          <div>
            <p className="kicker text-[#8C6239]">COMPLETE THE LOOK</p>
            <h2 className="font-display text-3xl font-semibold text-[#141416] mt-1">
              Frequently Styled With
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {completeTheLook.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* S5: Verified Reviews & Fit Feedback Gauge */}
      <section className="space-y-8 border-t border-[#E7E5DF] pt-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="kicker text-[#8C6239]">VERIFIED COMMUNITY FEEDBACK</p>
            <h2 className="font-display text-3xl font-semibold text-[#141416] mt-1">
              Reviews &amp; Fit Profile ({product.reviews.length})
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex min-h-[44px] items-center gap-2 text-sm text-[#52525B] cursor-pointer">
              <input
                type="checkbox"
                checked={photoReviewsOnly}
                onChange={(e) => setPhotoReviewsOnly(e.target.checked)}
                className="h-4 w-4 accent-[#141416]"
              />
              <span>With Photos Only</span>
            </label>
            <Button variant="outline" size="sm" onClick={() => setReviewModalOpen(true)}>
              Write Review
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 border border-[#E7E5DF] bg-white p-8">
          <div className="md:col-span-4 space-y-2 border-b md:border-b-0 md:border-r border-[#E7E5DF] pb-4 md:pb-0 md:pr-6">
            <p className="font-display text-5xl font-semibold text-[#141416] tabular-nums">
              {Number(product.ratingAvg || 4.8).toFixed(1)}
            </p>
            <p className="text-sm text-[#71717A]">Based on {product.reviews.length} verified reviews</p>
          </div>

          <div className="md:col-span-8 space-y-4">
            <p className="kicker text-[#52525B]">Community Fit Feedback</p>
            <div className="relative h-2.5 w-full bg-[#F4F3EF] border border-[#E7E5DF]">
              <div
                className="absolute top-1/2 -translate-y-1/2 h-4 w-4 bg-[#141416]"
                style={{ left: `calc(${Math.min(96, Math.max(4, fitScorePct))}% - 8px)` }}
              />
            </div>
            <div className="flex justify-between text-sm text-[#71717A]">
              <span>Runs Small ({fitCounts.runs_small})</span>
              <span className="font-medium text-[#141416]">True to Size ({fitCounts.true_to_size})</span>
              <span>Runs Large ({fitCounts.runs_large})</span>
            </div>
          </div>
        </div>

        <div className="divide-y divide-[#E7E5DF] border-y border-[#E7E5DF] bg-white">
          {filteredReviews.length === 0 ? (
            <p className="p-8 text-base text-[#71717A]">No reviews match the current filter.</p>
          ) : (
            filteredReviews.map((rev) => (
              <div key={rev.id} className="p-8 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#141416]">{rev.user.fullName}</span>
                  <span className="text-[#8C6239] tabular-nums">{rev.rating} / 5 ★</span>
                </div>
                <p className="text-sm uppercase tracking-[0.06em] text-[#71717A]">
                  Fit: {rev.fitFeedback.replace(/_/g, ' ')}
                </p>
                <p className="text-base text-[#52525B]">{rev.comment}</p>
                {rev.vendorReply && (
                  <div className="mt-3 border-l-2 border-[#8C6239] pl-4 text-sm text-[#52525B]">
                    <span className="font-semibold text-[#141416]">{product.vendor.storeName}:</span>{' '}
                    {rev.vendorReply}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* S6: Related */}
      {related.length > 0 && (
        <section className="space-y-8 border-t border-[#E7E5DF] pt-14">
          <div>
            <p className="kicker text-[#8C6239]">SIMILAR SILHOUETTES</p>
            <h2 className="font-display text-3xl font-semibold text-[#141416] mt-1">You May Also Like</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {related.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Add-to-Cart Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-[#E7E5DF] bg-white px-4 py-3 md:hidden">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#141416] truncate">{product.title}</p>
          <Price amount={salePrice ?? basePrice} className="text-base" />
        </div>
        <Button onClick={() => handleAddToBag(false)} disabled={available <= 0} size="md">
          {available > 0 ? `Add (${selectedSize})` : 'Out of Stock'}
        </Button>
      </div>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <Modal open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} title="Garment Size Guide" maxWidthClass="max-w-xl">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#52525B]">
                {product.sizeChart?.modelRef || 'Model is 5\'10" (178cm) wearing Size M'}
              </p>
              <div className="inline-flex border border-[#E7E5DF]">
                <button
                  type="button"
                  onClick={() => setUnit('cm')}
                  className={`min-h-[44px] px-4 text-sm ${unit === 'cm' ? 'bg-[#141416] text-white' : 'text-[#52525B]'}`}
                >
                  CM
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('in')}
                  className={`min-h-[44px] px-4 text-sm ${unit === 'in' ? 'bg-[#141416] text-white' : 'text-[#52525B]'}`}
                >
                  INCH
                </button>
              </div>
            </div>
            <div className="overflow-x-auto border border-[#E7E5DF]">
              <table className="w-full text-left text-sm tabular-nums">
                <thead className="bg-[#FAF9F6] border-b border-[#E7E5DF]">
                  <tr>
                    <th className="p-3.5">Size</th>
                    <th className="p-3.5">Chest</th>
                    <th className="p-3.5">Waist</th>
                    <th className="p-3.5">Shoulder</th>
                    <th className="p-3.5">Sleeve</th>
                    <th className="p-3.5">Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5DF]">
                  {defaultMeasurements.map((m) => (
                    <tr key={m.size}>
                      <td className="p-3.5 font-medium">{m.size}</td>
                      <td className="p-3.5">{convertVal(m.chestCm)}</td>
                      <td className="p-3.5">{convertVal(m.waistCm)}</td>
                      <td className="p-3.5">{convertVal(m.shoulderCm)}</td>
                      <td className="p-3.5">{convertVal(m.sleeveCm)}</td>
                      <td className="p-3.5">{convertVal(m.lengthCm)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Modal>
      )}

      {/* Zoom Modal */}
      {zoomSrc && (
        <Modal open={Boolean(zoomSrc)} onClose={() => setZoomSrc(null)} title={product.title} maxWidthClass="max-w-3xl">
          <div className="relative aspect-[3/4] w-full bg-[#F4F3EF]">
            <SafeImage src={zoomSrc} alt={product.title} fill className="object-contain" />
          </div>
        </Modal>
      )}

      {/* Write Review Modal */}
      {reviewModalOpen && (
        <Modal open={reviewModalOpen} onClose={() => setReviewModalOpen(false)} title="Write Verified Review">
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            {reviewMsg && <p className="text-sm text-[#9F1239]">{reviewMsg}</p>}
            <div className="space-y-1.5">
              <label className="block kicker text-[#52525B]">Rating</label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="min-h-[48px] w-full border border-[#E7E5DF] px-3 text-base"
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
                className="min-h-[48px] w-full border border-[#E7E5DF] px-3 text-base"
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
                className="w-full border border-[#E7E5DF] p-3 text-base focus:border-[#141416] focus:outline-none"
              />
            </div>
            <Button type="submit" className="w-full">Submit Review</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
