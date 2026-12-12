'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';

const GATEWAYS = [
  { id: 'stripe', label: 'Cards / Apple Pay / Google Pay (Stripe)', region: 'Global' },
  { id: 'sslcommerz', label: 'SSLCommerz (Cards, NetBanking, Wallets)', region: 'Bangladesh' },
  { id: 'bkash', label: 'bKash Tokenized Wallet', region: 'MFS' },
  { id: 'nagad', label: 'Nagad Merchant Wallet', region: 'MFS' },
  { id: 'paypal', label: 'PayPal Cross-Border', region: 'International' },
  { id: 'cod', label: 'Cash on Delivery (COD)', region: 'Domestic' },
] as const;

export default function CheckoutPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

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
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
    deliveryTier === 'express' ? 180 : deliveryTier === 'pickup' ? 0 : subtotal >= 3500 ? 0 : 100;
  const codFee = paymentMethod === 'cod' ? 60 : 0;
  const grandTotal = subtotal + shippingFee + codFee;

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
          couponCode: couponCode || undefined,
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
    <StorefrontShell>
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8 py-12 space-y-8">
        {/* S1: Progress Stepper */}
        <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-5">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#141416]">Checkout</h1>
          <div className="flex items-center gap-3 text-xs">
            {['Information', 'Shipping', 'Payment', 'Confirm'].map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep((i + 1) as 1 | 2 | 3 | 4)}
                className={`${step === i + 1 ? 'font-semibold text-[#141416] underline underline-offset-4' : 'text-[#71717A]'}`}
              >
                0{i + 1} {label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="border border-[#9F1239] bg-[#FFF1F2] p-4 text-xs text-[#9F1239]">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            {/* S2: Contact & Shipping Address */}
            <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
              <h2 className="kicker text-[#8C6239]">01 / Contact &amp; Shipping Address</h2>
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

            {/* S3: Delivery Tier Selector */}
            <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
              <h2 className="kicker text-[#8C6239]">02 / Delivery Tier</h2>
              {uniqueVendors > 1 && (
                <div className="border border-[#D6C3A5] bg-[#FAF9F6] p-3 text-xs text-[#8C6239]">
                  Your bag contains items from {uniqueVendors} independent houses. Each house dispatches its package with separate tracking.
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'standard', title: 'Standard Delivery', desc: '2-4 business days' },
                  { id: 'express', title: 'Express Courier', desc: 'Next-day dispatch (৳180)' },
                  { id: 'pickup', title: 'Studio Pickup', desc: 'Collect from studio (Free)' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      setDeliveryTier(tier.id as 'standard' | 'express' | 'pickup');
                      setStep(3);
                    }}
                    className={`border p-4 text-left transition-colors ${
                      deliveryTier === tier.id ? 'border-[#141416] bg-[#FAF9F6]' : 'border-[#E7E5DF]'
                    }`}
                  >
                    <p className="text-sm font-medium text-[#141416]">{tier.title}</p>
                    <p className="text-xs text-[#71717A] mt-1">{tier.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* S4: Multi-Gateway Payment Selector */}
            <div className="border border-[#E7E5DF] bg-white p-6 space-y-4">
              <h2 className="kicker text-[#8C6239]">03 / Payment Method</h2>
              <div className="space-y-2.5">
                {GATEWAYS.map((gw) => (
                  <label
                    key={gw.id}
                    className={`flex items-center justify-between border p-4 cursor-pointer ${
                      paymentMethod === gw.id ? 'border-[#141416] bg-[#FAF9F6]' : 'border-[#E7E5DF]'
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
                        className="accent-[#141416]"
                      />
                      <span className="text-sm font-medium text-[#141416]">{gw.label}</span>
                    </div>
                    <span className="text-[10px] uppercase tracking-[0.06em] text-[#71717A]">{gw.region}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* S5: Sticky Order Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 border border-[#E7E5DF] bg-white p-6 space-y-5">
              <h2 className="kicker text-[#52525B]">Order Summary ({items.length})</h2>
              <div className="space-y-2 text-xs text-[#52525B] max-h-48 overflow-y-auto scrollbar-minimal">
                {items.map((it) => (
                  <div key={it.variantId} className="flex justify-between gap-2">
                    <span className="truncate">{it.quantity}x {it.title} ({it.sizeLabel})</span>
                    <Price amount={it.unitPrice * it.quantity} />
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Coupon code"
                  className="h-9 flex-1 border border-[#E7E5DF] px-3 text-xs uppercase"
                />
              </div>

              <div className="space-y-2 border-t border-[#E7E5DF] pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#52525B]">Subtotal</span>
                  <Price amount={subtotal} />
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52525B]">Shipping</span>
                  <span>{shippingFee === 0 ? 'Free' : <Price amount={shippingFee} />}</span>
                </div>
                {codFee > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#52525B]">COD Handling</span>
                    <Price amount={codFee} />
                  </div>
                )}
                <div className="flex justify-between font-semibold pt-2 border-t border-[#E7E5DF]">
                  <span>Total</span>
                  <Price amount={grandTotal} className="text-lg" />
                </div>
              </div>

              <Button
                onClick={handleCompletePurchase}
                loading={loading}
                disabled={items.length === 0 || !recipient || !phone || !street}
                className="w-full"
                size="lg"
              >
                Complete Purchase
              </Button>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
