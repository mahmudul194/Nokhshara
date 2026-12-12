'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { useCartStore } from '@/stores/cartStore';

const FREE_SHIPPING_THRESHOLD = 3500;

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const savedForLater = useCartStore((s) => s.savedForLater);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const saveForLater = useCartStore((s) => s.saveForLater);
  const moveToCart = useCartStore((s) => s.moveToCart);

  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [city, setCity] = useState('Dhaka');

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const estShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : city === 'Dhaka' ? 80 : 150;

  const grouped = items.reduce<Record<string, typeof items>>((acc, item) => {
    if (!acc[item.vendorName]) acc[item.vendorName] = [];
    acc[item.vendorName].push(item);
    return acc;
  }, {});

  const handleApplyCoupon = () => {
    if (couponCode.trim().toUpperCase() === 'WELCOME10') {
      setAppliedDiscount(Math.round(subtotal * 0.1));
    } else if (couponCode.trim().toUpperCase() === 'SEREIN500' && subtotal >= 4000) {
      setAppliedDiscount(500);
    } else {
      setAppliedDiscount(0);
    }
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-12 space-y-8">
        <div className="border-b border-[#E7E5DF] pb-5 flex items-end justify-between">
          <div>
            <p className="kicker text-[#8C6239]">SHOPPING BAG</p>
            <h1 className="font-display text-3xl font-semibold text-[#141416] mt-1">Your Bag</h1>
          </div>
          <Link href="/shop" className="text-xs uppercase tracking-[0.08em] text-[#52525B] hover:text-[#141416]">
            Continue Shopping
          </Link>
        </div>

        {/* S1: Free-Shipping Threshold Progress Bar */}
        <div className="border border-[#E7E5DF] bg-white p-4 space-y-2">
          <p className="text-xs text-[#52525B]">
            {remaining === 0 ? (
              <span className="text-[#166534] font-medium">Complimentary Express Shipping unlocked</span>
            ) : (
              <>
                Add <Price amount={remaining} className="text-xs font-medium" /> more for complimentary express shipping
              </>
            )}
          </p>
          <div className="h-1.5 w-full bg-[#E7E5DF]">
            <div className="h-full bg-[#141416] transition-all duration-300" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {items.length === 0 ? (
          <div className="border border-[#E7E5DF] bg-white p-14 text-center space-y-4">
            <p className="text-sm text-[#52525B]">Your bag is empty.</p>
            <Link
              href="/shop"
              className="inline-flex h-11 items-center justify-center bg-[#141416] px-7 text-sm font-medium text-white"
            >
              Explore Archive
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* S2 & S3: Vendor-Grouped Cart Table + Coupon */}
            <div className="lg:col-span-8 space-y-6">
              {Object.entries(grouped).map(([vendorName, vendorItems]) => (
                <div key={vendorName} className="border border-[#E7E5DF] bg-white">
                  <div className="border-b border-[#E7E5DF] bg-[#FAF9F6] px-5 py-3">
                    <p className="kicker text-[#8C6239]">Sold by {vendorName}</p>
                  </div>
                  <div className="divide-y divide-[#E7E5DF]">
                    {vendorItems.map((item) => (
                      <div key={item.variantId} className="flex flex-col sm:flex-row sm:items-center gap-4 p-5">
                        <div className="relative h-24 w-18 shrink-0 bg-[#F4F3EF]">
                          <Image src={item.imageUrl} alt={item.title} fill sizes="72px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <Link href={`/product/${item.productSlug}`} className="text-sm font-medium text-[#141416] hover:text-[#8C6239]">
                            {item.title}
                          </Link>
                          <p className="text-xs text-[#71717A]">
                            Color: {item.colorName} &bull; Size: {item.sizeLabel}
                          </p>
                          <div className="flex items-center gap-4 pt-1 text-xs">
                            <button
                              type="button"
                              onClick={() => saveForLater(item.variantId)}
                              className="text-[#52525B] underline underline-offset-4 hover:text-[#141416]"
                            >
                              Save for Later
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(item.variantId)}
                              className="inline-flex items-center gap-1 text-[#71717A] hover:text-[#9F1239]"
                            >
                              <Trash2 className="h-3 w-3" /> Remove
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6">
                          <div className="inline-flex items-center border border-[#E7E5DF]">
                            <button
                              type="button"
                              onClick={() => updateQty(item.variantId, item.quantity - 1)}
                              className="p-2 text-[#52525B]"
                              aria-label="Decrease"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-3 text-xs tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.variantId, item.quantity + 1)}
                              className="p-2 text-[#52525B]"
                              aria-label="Increase"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <Price amount={item.unitPrice * item.quantity} className="text-sm font-medium" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {/* S3: Coupon & Delivery Estimate */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-[#E7E5DF] bg-white p-5">
                <div className="space-y-2">
                  <p className="kicker text-[#52525B]">Promo / Voucher Code</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="WELCOME10"
                      className="h-10 flex-1 border border-[#E7E5DF] px-3 text-sm uppercase"
                    />
                    <Button variant="outline" onClick={handleApplyCoupon}>
                      Apply
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="kicker text-[#52525B]">Estimated Delivery City</p>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="h-10 w-full border border-[#E7E5DF] px-3 text-sm"
                  >
                    <option value="Dhaka">Dhaka (1-2 Business Days)</option>
                    <option value="Chattogram">Chattogram (2-4 Business Days)</option>
                    <option value="Other">Nationwide (3-5 Business Days)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* S4: Sticky Order Summary Card */}
            <div className="lg:col-span-4">
              <div className="sticky top-24 border border-[#E7E5DF] bg-white p-6 space-y-5">
                <h2 className="kicker text-[#52525B]">Order Summary</h2>
                <div className="space-y-3 text-sm border-b border-[#E7E5DF] pb-4">
                  <div className="flex justify-between">
                    <span className="text-[#52525B]">Subtotal</span>
                    <Price amount={subtotal} />
                  </div>
                  {appliedDiscount > 0 && (
                    <div className="flex justify-between text-[#166534]">
                      <span>Promo Savings</span>
                      <span>-<Price amount={appliedDiscount} /></span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#52525B]">Estimated Shipping</span>
                    <span>{estShipping === 0 ? 'Complimentary' : <Price amount={estShipping} />}</span>
                  </div>
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-sm font-semibold">Estimated Total</span>
                  <Price amount={Math.max(0, subtotal - appliedDiscount + estShipping)} className="text-lg font-semibold" />
                </div>
                <Link
                  href="/checkout"
                  className="flex h-12 w-full items-center justify-center bg-[#141416] text-sm font-medium text-white hover:bg-[#27272A] transition-colors"
                >
                  Proceed to Checkout
                </Link>
                <p className="text-[11px] text-[#71717A] text-center">
                  Stripe &bull; SSLCommerz &bull; bKash &bull; Nagad &bull; PayPal &bull; COD
                </p>
              </div>
            </div>
          </div>
        )}

        {savedForLater.length > 0 && (
          <div className="border-t border-[#E7E5DF] pt-8 space-y-4">
            <h2 className="kicker text-[#52525B]">Saved for Later ({savedForLater.length})</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {savedForLater.map((item) => (
                <div key={item.variantId} className="border border-[#E7E5DF] bg-white p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{item.title}</p>
                    <p className="text-xs text-[#71717A]">{item.colorName} / {item.sizeLabel}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => moveToCart(item.variantId)}>
                    Move to Bag
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
