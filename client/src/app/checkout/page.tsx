'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';

const ALL_GATEWAYS = [
  { id: 'stripe', label: 'Cards / Apple Pay / Google Pay (Stripe)', region: 'Global' },
  { id: 'sslcommerz', label: 'SSLCommerz (Cards, NetBanking, Wallets)', region: 'Bangladesh' },
  { id: 'bkash', label: 'bKash Tokenized Wallet', region: 'MFS' },
  { id: 'nagad', label: 'Nagad Merchant Wallet', region: 'MFS' },
  { id: 'paypal', label: 'PayPal Cross-Border', region: 'International' },
  { id: 'cod', label: 'Cash on Delivery (COD)', region: 'Domestic' },
] as const;

interface CheckoutConfig {
  gateways: {
    stripe: boolean;
    sslcommerz: boolean;
    bkash: boolean;
    nagad: boolean;
    paypal: boolean;
    cod: { enabled: boolean; maxOrderCap: number; handlingFee: number };
  };
  freeShippingThreshold: number;
  standardShippingFee: number;
  expressShippingFee: number;
}

const DEFAULT_CONFIG: CheckoutConfig = {
  gateways: {
    stripe: true,
    sslcommerz: true,
    bkash: true,
    nagad: true,
    paypal: true,
    cod: { enabled: true, maxOrderCap: 15000, handlingFee: 60 },
  },
  freeShippingThreshold: 3500,
  standardShippingFee: 100,
  expressShippingFee: 180,
};

function CheckoutInner() {
  const router = useRouter();
  const params = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  const [config, setConfig] = useState<CheckoutConfig>(DEFAULT_CONFIG);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [guestEmail, setGuestEmail] = useState('');
  const [recipient, setRecipient] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Dhaka');
  const [area, setArea] = useState('');
  const [street, setStreet] = useState('');
  const [postal, setPostal] = useState('');
  const [deliveryTier, setDeliveryTier] = useState<'standard' | 'express' | 'pickup'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<string>('stripe');
  const [couponCode, setCouponCode] = useState(params.get('coupon') || '');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMsg, setCouponMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<CheckoutConfig>('/checkout/config')
      .then((c) => {
        if (c?.gateways) setConfig(c);
      })
      .catch(() => undefined);
  }, []);

  const enabledGateways = useMemo(() => {
    return ALL_GATEWAYS.filter((gw) =>
      gw.id === 'cod' ? config.gateways.cod.enabled : config.gateways[gw.id] !== false,
    );
  }, [config]);

  useEffect(() => {
    if (enabledGateways.length > 0 && !enabledGateways.some((g) => g.id === paymentMethod)) {
      setPaymentMethod(enabledGateways[0].id);
    }
  }, [enabledGateways, paymentMethod]);

  useEffect(() => {
    if (user) {
      setRecipient((r) => r || user.fullName);
      setPhone((p) => p || user.phone || '');
      apiFetch<Array<{ recipient: string; phone: string; city: string; area: string; street: string; postal: string; isDefault: boolean }>>(
        '/customer/addresses',
      )
        .then((addrs) => {
          const def = addrs.find((a) => a.isDefault) || addrs[0];
          if (def) {
            setRecipient(def.recipient);
            setPhone(def.phone);
            setCity(def.city);
            setArea(def.area);
            setStreet(def.street);
            setPostal(def.postal);
          }
        })
        .catch(() => undefined);
    }
  }, [user]);

  const uniqueVendors = new Set(items.map((i) => i.vendorId)).size;
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const shippingFee =
    deliveryTier === 'express'
      ? config.expressShippingFee
      : deliveryTier === 'pickup'
        ? 0
        : subtotal >= config.freeShippingThreshold
          ? 0
          : config.standardShippingFee;
  const codFee = paymentMethod === 'cod' ? config.gateways.cod.handlingFee : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingFee + codFee);
  const exceedsCodCap = paymentMethod === 'cod' && grandTotal > config.gateways.cod.maxOrderCap;

  const validateCoupon = async (codeToCheck: string) => {
    const clean = codeToCheck.trim().toUpperCase();
    if (!clean) return;
    setValidatingCoupon(true);
    setCouponMsg(null);
    try {
      const res = await apiFetch<{ valid: boolean; code?: string; discountAmount?: number; message?: string }>(
        '/checkout/validate-coupon',
        {
          method: 'POST',
          body: JSON.stringify({ code: clean, subtotal }),
        },
      );
      if (res.valid && res.code) {
        setAppliedCoupon(res.code);
        setDiscountAmount(Number(res.discountAmount ?? 0));
        setCouponMsg({ tone: 'ok', text: res.message || `${res.code} applied.` });
      } else {
        setAppliedCoupon(null);
        setDiscountAmount(0);
        setCouponMsg({ tone: 'err', text: res.message || 'Invalid coupon.' });
      }
    } catch (err) {
      setAppliedCoupon(null);
      setDiscountAmount(0);
      setCouponMsg({ tone: 'err', text: err instanceof Error ? err.message : 'Coupon check failed.' });
    } finally {
      setValidatingCoupon(false);
    }
  };

  useEffect(() => {
    const initial = params.get('coupon');
    if (initial && subtotal > 0 && !appliedCoupon) {
      validateCoupon(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const handleCompletePurchase = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{
        orderNumber: string;
        session: { redirectUrl: string };
      }>('/checkout/create-session', {
        method: 'POST',
        body: JSON.stringify({
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          guestEmail: user ? undefined : guestEmail,
          shippingAddress: { recipient, phone, city, area, street, postal },
          deliveryTier,
          paymentMethod,
          couponCode: appliedCoupon || couponCode.trim() || undefined,
        }),
      });
      clearCart();
      if (res.session?.redirectUrl) {
        window.location.href = res.session.redirectUrl;
      } else {
        router.push(`/checkout/success?orderNumber=${res.orderNumber}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-12 space-y-8">
      <div className="flex items-center justify-between border-b border-[#D2CFC5] pb-5">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#111111]">Checkout</h1>
        <div className="flex items-center gap-3 text-xs">
          {['Information', 'Shipping', 'Payment', 'Confirm'].map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep((i + 1) as 1 | 2 | 3 | 4)}
              className={`${step === i + 1 ? 'font-semibold text-[#111111] underline underline-offset-4' : 'text-[#686865]'}`}
            >
              0{i + 1} {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="border border-[#B71C1C] bg-[#FFF1F2] p-4 text-xs text-[#B71C1C]">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
            <h2 className="kicker text-[#1B3B2B]">01 / Contact &amp; Shipping Address</h2>
            {!user && (
              <Input
                label="Guest Email"
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Recipient Name" value={recipient} onChange={(e) => setRecipient(e.target.value)} required />
              <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} required />
              <Input label="Area" value={area} onChange={(e) => setArea(e.target.value)} required />
              <Input label="Postal Code" value={postal} onChange={(e) => setPostal(e.target.value)} required />
            </div>
            <Input label="Street Address" value={street} onChange={(e) => setStreet(e.target.value)} required />
          </div>

          <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
            <h2 className="kicker text-[#1B3B2B]">02 / Delivery Tier</h2>
            {uniqueVendors > 1 && (
              <div className="border border-[#EAE8E1] bg-[#F5F4F0] p-3 text-xs text-[#1B3B2B]">
                Your bag contains items from {uniqueVendors} independent houses. Each house dispatches its package with separate tracking.
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'standard', title: 'Standard Delivery', desc: `2-4 business days (Free over ৳${config.freeShippingThreshold.toLocaleString()})` },
                { id: 'express', title: 'Express Courier', desc: `Next-day dispatch (৳${config.expressShippingFee})` },
                { id: 'pickup', title: 'Studio Pickup', desc: 'Collect from studio (Free)' },
              ].map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => {
                    setDeliveryTier(tier.id as 'standard' | 'express' | 'pickup');
                    setStep(3);
                  }}
                  className={`border p-4 text-left transition-colors cursor-pointer ${
                    deliveryTier === tier.id ? 'border-[#111111] bg-[#F5F4F0]' : 'border-[#D2CFC5]'
                  }`}
                >
                  <p className="text-sm font-medium text-[#111111]">{tier.title}</p>
                  <p className="text-xs text-[#686865] mt-1">{tier.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="border border-[#D2CFC5] bg-white p-6 space-y-4">
            <h2 className="kicker text-[#1B3B2B]">03 / Payment Method</h2>
            <div className="space-y-2.5">
              {enabledGateways.map((gw) => (
                <label
                  key={gw.id}
                  className={`flex items-center justify-between border p-4 cursor-pointer ${
                    paymentMethod === gw.id ? 'border-[#111111] bg-[#F5F4F0]' : 'border-[#D2CFC5]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="gateway"
                      checked={paymentMethod === gw.id}
                      onChange={() => {
                        setPaymentMethod(gw.id);
                        setStep(4);
                      }}
                      className="accent-[#111111]"
                    />
                    <span className="text-sm font-medium text-[#111111]">{gw.label}</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.06em] text-[#686865]">{gw.region}</span>
                </label>
              ))}
            </div>
            {exceedsCodCap && (
              <p className="text-xs text-[#B71C1C]">
                Cash on Delivery is capped at ৳{config.gateways.cod.maxOrderCap.toLocaleString()}. Please choose a digital payment method.
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-24 border border-[#D2CFC5] bg-white p-6 space-y-5">
            <h2 className="kicker text-[#4A4A48]">Order Summary ({items.length})</h2>
            <div className="space-y-2 text-xs text-[#4A4A48] max-h-48 overflow-y-auto scrollbar-minimal">
              {items.map((it) => (
                <div key={it.variantId} className="flex justify-between gap-2">
                  <span className="truncate">{it.quantity}x {it.title} ({it.sizeLabel})</span>
                  <Price amount={it.unitPrice * it.quantity} />
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Coupon code"
                  className="h-9 flex-1 border border-[#D2CFC5] px-3 text-xs uppercase"
                />
                <Button size="sm" variant="outline" loading={validatingCoupon} onClick={() => validateCoupon(couponCode)}>
                  Apply
                </Button>
              </div>
              {couponMsg && (
                <p className={`text-xs ${couponMsg.tone === 'ok' ? 'text-[#1B5E20]' : 'text-[#B71C1C]'}`}>
                  {couponMsg.text}
                </p>
              )}
            </div>

            <div className="space-y-2 border-t border-[#D2CFC5] pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[#4A4A48]">Subtotal</span>
                <Price amount={subtotal} />
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#1B5E20]">
                  <span>Discount ({appliedCoupon})</span>
                  <span>-<Price amount={discountAmount} /></span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#4A4A48]">Shipping</span>
                <span>{shippingFee === 0 ? 'Free' : <Price amount={shippingFee} />}</span>
              </div>
              {codFee > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#4A4A48]">COD Handling</span>
                  <Price amount={codFee} />
                </div>
              )}
              <div className="flex justify-between font-semibold pt-2 border-t border-[#D2CFC5]">
                <span>Total</span>
                <Price amount={grandTotal} className="text-lg" />
              </div>
            </div>

            <Button
              onClick={handleCompletePurchase}
              loading={loading}
              disabled={items.length === 0 || !recipient || !phone || !street || exceedsCodCap}
              className="w-full"
              size="lg"
            >
              Complete Purchase
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <StorefrontShell>
      <Suspense fallback={<div className="py-20 text-center text-sm">Loading checkout...</div>}>
        <CheckoutInner />
      </Suspense>
    </StorefrontShell>
  );
}
