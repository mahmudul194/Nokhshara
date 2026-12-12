'use client';

import { useState, type FormEvent } from 'react';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Price } from '@/components/ui/Price';
import { apiFetch } from '@/lib/api';

const STAGES = ['placed', 'packing', 'shipped', 'out_for_delivery', 'delivered'] as const;
const STAGE_LABELS: Record<(typeof STAGES)[number], string> = {
  placed: 'Placed',
  packing: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
};

interface TrackResult {
  orderNumber: string;
  createdAt: string;
  paymentStatus: string;
  grandTotal: string;
  subOrders: Array<{
    id: string;
    fulfillmentStatus: string;
    courierName?: string | null;
    trackingNo?: string | null;
    vendor: { storeName: string; slug: string };
    items: Array<{ id: string; titleSnapshot: string; size: string; color: string; qty: number }>;
  }>;
}

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [contact, setContact] = useState('');
  const [result, setResult] = useState<TrackResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch<TrackResult>(
        `/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&contact=${encodeURIComponent(contact)}`,
      );
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Order not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-4xl px-4 sm:px-8 py-14 space-y-10">
        <div className="space-y-2 border-b border-[#D2CFC5] pb-6">
          <p className="kicker text-[#1B3B2B]">LIVE SHIPMENT TRACKING</p>
          <h1 className="font-display text-3xl font-semibold text-[#111111]">Track Your Order</h1>
          <p className="text-sm text-[#4A4A48]">
            Enter your Order Number (e.g., RSH-2026-1001) and the email or phone used at checkout.
          </p>
        </div>

        <form onSubmit={handleLookup} className="grid grid-cols-1 sm:grid-cols-12 gap-4 border border-[#D2CFC5] bg-white p-6 items-end">
          <div className="sm:col-span-5">
            <Input
              label="Order Number"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="RSH-2026-1001"
              required
            />
          </div>
          <div className="sm:col-span-5">
            <Input
              label="Email or Phone"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="ayaat.rahman@nokshara.store"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" loading={loading} className="w-full h-11">
              Track
            </Button>
          </div>
        </form>

        {error && (
          <div className="border border-[#B71C1C] bg-[#FFF1F2] p-4 text-xs text-[#B71C1C]">{error}</div>
        )}

        {result && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#D2CFC5] bg-white p-6">
              <div>
                <p className="kicker text-[#1B3B2B]">ORDER {result.orderNumber}</p>
                <p className="text-xs text-[#686865] mt-1">
                  Placed {new Date(result.createdAt).toLocaleDateString()} &bull; Payment: {result.paymentStatus}
                </p>
              </div>
              <Price amount={result.grandTotal} className="text-lg font-semibold" />
            </div>

            {result.subOrders.map((sub) => {
              const stageIdx = Math.max(
                0,
                STAGES.indexOf(
                  sub.fulfillmentStatus === 'confirmed'
                    ? 'placed'
                    : (sub.fulfillmentStatus as (typeof STAGES)[number]),
                ),
              );
              return (
                <div key={sub.id} className="border border-[#D2CFC5] bg-white p-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D2CFC5] pb-4">
                    <p className="text-sm font-semibold text-[#111111]">Dispatch by {sub.vendor.storeName}</p>
                    {sub.trackingNo && (
                      <p className="text-xs text-[#4A4A48] tabular-nums">
                        {sub.courierName}: <span className="font-medium text-[#111111]">{sub.trackingNo}</span>
                      </p>
                    )}
                  </div>

                  {/* 5-Stage Visual Timeline */}
                  <div className="grid grid-cols-5 gap-2">
                    {STAGES.map((st, idx) => {
                      const done = idx <= stageIdx;
                      return (
                        <div key={st} className="space-y-2">
                          <div className={`h-1.5 w-full ${done ? 'bg-[#111111]' : 'bg-[#D2CFC5]'}`} />
                          <p className={`text-[11px] ${done ? 'font-medium text-[#111111]' : 'text-[#686865]'}`}>
                            {STAGE_LABELS[st]}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-1 text-xs text-[#4A4A48]">
                    {sub.items.map((it) => (
                      <p key={it.id}>
                        {it.qty}x {it.titleSnapshot} ({it.color} / {it.size})
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
