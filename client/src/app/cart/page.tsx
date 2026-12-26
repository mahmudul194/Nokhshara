'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { apiFetch } from '@/lib/api';
import { useCartStore } from '@/stores/cartStore';

interface CheckoutConfig {
  freeShippingThreshold: number;
  standardShippingFee: number;
  expressShippingFee: number;
}

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const savedForLater = useCartStore((s) => s.savedForLater);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const saveForLater = useCartStore((s) => s.saveForLater);
  const moveToCart = useCartStore((s) => s.moveToCart);

  const [config, setConfig] = useState<CheckoutConfig>({
    freeShippingThreshold: 3500,
    standardShippingFee: 100,
    expressShippingFee: 180,
  });
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [city, setCity] = useState('Dhaka');

  useEffect(() => {
    apiFetch<CheckoutConfig>('/checkout/config')
      .then((c) => {
        if (c && typeof c.freeShippingThreshold === 'number') setConfig(c);
      })
      .catch(() => undefined);
  }, []);

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const freeThreshold = config.freeShippingThreshold;
  const remaining = Math.max(0, freeThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / Math.max(1, freeThreshold)) * 100));
  const estShipping =
    subtotal >= freeThreshold || subtotal === 0 ? 0 : city === 'Dhaka' ? config.standardShippingFee : Math.max(config.standardShippingFee, 150);

  const grouped = items.reduce<Record<string, typeof items>>((acc, item) => {
    if (!acc[item.vendorName]) acc[item.vendorName] = [];
    acc[item.vendorName].push(item);
    return acc;
  }, {});

  const handleApplyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    setApplyingCoupon(true);
    setCouponMsg(null);
    try {
      const res = await apiFetch<{ valid: boolean; code?: string; discountAmount?: number; message?: string }>(
        '/checkout/validate-coupon',
        {
          method: 'POST',
          body: JSON.stringify({ code, subtotal }),
        },
      );
      if (res.valid && res.code) {
        setAppliedCoupon(res.code);
        setAppliedDiscount(Number(res.discountAmount ?? 0));
        setCouponMsg({ tone: 'ok', text: res.message || `${res.code} applied.` });
      } else {
        setAppliedCoupon(null);
        setAppliedDiscount(0);
        setCouponMsg({ tone: 'err', text: res.message || 'Invalid coupon code.' });
      }
    } catch (err) {
      setAppliedCoupon(null);
      setAppliedDiscount(0);
      setCouponMsg({ tone: 'err', text: err instanceof Error ? err.message : 'Unable to validate coupon.' });
    } finally {
      setApplyingCoupon(false);
    }
  };

  const checkoutHref = appliedCoupon ? `/checkout?coupon=${encodeURIComponent(appliedCoupon)}` : '/checkout';

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-12 space-y-8">
        <div className="border-b border-[#D2CFC5] pb-5 flex items-end justify-between">
          <div>
            <p className="kicker text-[#1B3B2B]">SHOPPING BAG</p>
            <h1 className="font-display text-3xl font-semibold text-[#111111] mt-1">Your Bag</h1>
          </div>
          <Link href="/shop" className="text-xs uppercase tracking-[0.08em] text-[#4A4A48] hover:text-[#111111]">
            Continue Shopping
          </Link>
        </div>

        <div className="border border-[#D2CFC5] bg-white p-4 space-y-2">
          <p className="text-xs text-[#4A4A48]">
            {remaining === 0 ? (
              <span className="text-[#1B5E20] font-medium">Complimentary Express Shipping unlocked</span>
            ) : (
              <>
                Add <Price amount={remaining} className="text-xs font-medium" /> more for complimentary express shipping
              </>
            )}
          </p>
          <div className="h-1.5 w-full bg-[#D2CFC5]">
            <div className="h-full bg-[#111111] transition-all duration-300" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {items.length === 0 ? (
          <div className="border border-[#D2CFC5] bg-white p-14 text-center space-y-4">
            <p className="text-sm text-[#4A4A48]">Your bag is empty.</p>
            <Link
              href="/shop"
              className="inline-flex h-11 items-center justify-center bg-[#111111] px-7 text-sm font-medium text-white"
            >
              Explore Archive
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              {Object.entries(grouped).map(([vendorName, vendorItems]) => (
                <div key={vendorName} className="border border-[#D2CFC5] bg-white">
                  <div className="border-b border-[#D2CFC5] bg-[#F5F4F0] px-5 py-3">
                    <p className="kicker text-[#1B3B2B]">Sold by {vendorName}</p>
                  </div>
                  <div className="divide-y divide-[#D2CFC5]">
                    {vendorItems.map((item) => (
                      <div key={item.variantId} className="flex flex-col sm:flex-row sm:items-center gap-4 p-5">
                        <div className="relative h-24 w-18 shrink-0 bg-[#EAE8E1]">
                          <Image src={item.imageUrl} alt={item.title} fill sizes="72px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <Link href={`/product/${item.productSlug}`} className="text-sm font-medium text-[#111111] hover:text-[#1B3B2B]">
                            {item.title}
                          </Link>
                          <p className="text-xs text-[#686865]">
                            Color: {item.colorName} &bull; Size: {item.sizeLabel}
                          </p>
                          <div className="flex items-center gap-4 pt-1 text-xs">
                            <button
                              type="button"
                              onClick={() => saveForLater(item.variantId)}
                              className="text-[#4A4A48] underline underline-offset-4 hover:text-[#111111] cursor-pointer"
                            >
                              Save for Later
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(item.variantId)}
                              className="inline-flex items-center gap-1 text-[#686865] hover:text-[#B71C1C] cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" /> Remove
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6">
                          <div className="inline-flex items-center border border-[#D2CFC5]">
                            <button
                              type="button"
                              onClick={() => updateQty(item.variantId, item.quantity - 1)}
                              className="p-2 text-[#4A4A48] cursor-pointer"
                              aria-label="Decrease"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-3 text-xs tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.variantId, item.quantity + 1)}
                              className="p-2 text-[#4A4A48] cursor-pointer"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-[#D2CFC5] bg-white p-5">
                <div className="space-y-2">
                  <p className="kicker text-[#4A4A48]">Promo / Voucher Code</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Enter voucher code"
                      className="h-10 flex-1 border border-[#D2CFC5] px-3 text-sm uppercase"
                    />
                    <Button variant="outline" onClick={handleApplyCoupon} loading={applyingCoupon}>
                      Apply
                    </Button>
                  </div>
                  {couponMsg && (
                    <p className={`text-xs ${couponMsg.tone === 'ok' ? 'text-[#1B5E20]' : 'text-[#B71C1C]'}`}>
                      {couponMsg.text}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <p className="kicker text-[#4A4A48]">Estimated Delivery City</p>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="h-10 w-full border border-[#D2CFC5] px-3 text-sm"
                  >
                    <option value="Dhaka">Dhaka (1-2 Business Days)</option>
                    <option value="Chattogram">Chattogram (2-4 Business Days)</option>
                    <option value="Other">Nationwide (3-5 Business Days)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="sticky top-24 border border-[#D2CFC5] bg-white p-6 space-y-5">
                <h2 className="kicker text-[#4A4A48]">Order Summary</h2>
                <div className="space-y-3 text-sm border-b border-[#D2CFC5] pb-4">
                  <div className="flex justify-between">
                    <span className="text-[#4A4A48]">Subtotal</span>
                    <Price amount={subtotal} />
                  </div>
                  {appliedDiscount > 0 && (
                    <div className="flex justify-between text-[#1B5E20]">
                      <span>Promo Savings ({appliedCoupon})</span>
                      <span>-<Price amount={appliedDiscount} /></span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#4A4A48]">Estimated Shipping</span>
                    <span>{estShipping === 0 ? 'Complimentary' : <Price amount={estShipping} />}</span>
                  </div>
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-sm font-semibold">Estimated Total</span>
                  <Price amount={Math.max(0, subtotal - appliedDiscount + estShipping)} className="text-lg font-semibold" />
                </div>
                <Link
                  href={checkoutHref}
                  className="flex h-12 w-full items-center justify-center bg-[#111111] text-sm font-medium text-white hover:bg-[#27272A] transition-colors"
                >
                  Proceed to Checkout
                </Link>
                <p className="text-[11px] text-[#686865] text-center">
                  Stripe &bull; SSLCommerz &bull; bKash &bull; Nagad &bull; PayPal &bull; COD
                </p>
              </div>
            </div>
          </div>
        )}

        {savedForLater.length > 0 && (
          <div className="border-t border-[#D2CFC5] pt-8 space-y-4">
            <h2 className="kicker text-[#4A4A48]">Saved for Later ({savedForLater.length})</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {savedForLater.map((item) => (
                <div key={item.variantId} className="border border-[#D2CFC5] bg-white p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{item.title}</p>
                    <p className="text-xs text-[#686865]">{item.colorName} / {item.sizeLabel}</p>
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
