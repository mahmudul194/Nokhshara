'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { m } from 'framer-motion';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { DURATION, EASE_OUT_EXPO, STAGGER } from '@/lib/motion';

function SuccessInner() {
  const params = useSearchParams();
  const orderNumber = params.get('orderNumber') || 'RSH-2026-CONFIRMED';
  const gateway = params.get('gateway') || 'stripe';

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-8 py-16 space-y-8">
      <m.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.section, ease: EASE_OUT_EXPO }}
        className="border border-[#D2CFC5] bg-white p-8 sm:p-10 space-y-4"
      >
        <svg className="h-10 w-10 text-[#1B5E20]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
          <m.circle
            cx="12"
            cy="12"
            r="10"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          />
          <m.path
            d="M8 12.5l2.5 2.5L16 9.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4, delay: 0.25, ease: EASE_OUT_EXPO }}
          />
        </svg>
        <p className="kicker text-[#1B3B2B]">ORDER CONFIRMED</p>
        <h1 className="font-display text-3xl font-semibold text-[#111111]">
          Thank you. Order {orderNumber} is confirmed.
        </h1>
        <p className="text-sm text-[#4A4A48]">
          Payment method: <span className="uppercase font-medium text-[#111111]">{gateway}</span>. An email receipt has been dispatched to your inbox.
        </p>
      </m.div>

      <m.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.section, delay: STAGGER.lines, ease: EASE_OUT_EXPO }}
        className="border border-[#D2CFC5] bg-white p-6 space-y-3"
      >
        <p className="kicker text-[#4A4A48]">Multi-Vendor Dispatch &amp; ETA</p>
        <p className="text-sm text-[#4A4A48]">
          Partner houses prepare orders within 1-2 business days. You can track each vendor sub-order independently in real time.
        </p>
      </m.div>

      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.section, delay: STAGGER.lines * 2, ease: EASE_OUT_EXPO }}
        className="flex flex-wrap gap-3"
      >
        <Link
          href={`/track-order`}
          className="inline-flex h-11 items-center justify-center bg-[#111111] px-6 text-sm font-medium text-white"
        >
          Track Order
        </Link>
        <Link
          href="/account/orders"
          className="inline-flex h-11 items-center justify-center border border-[#D2CFC5] bg-white px-6 text-sm font-medium text-[#111111]"
        >
          View My Orders &amp; Invoice
        </Link>
        <Link
          href="/shop"
          className="inline-flex h-11 items-center justify-center border border-[#D2CFC5] bg-white px-6 text-sm font-medium text-[#111111]"
        >
          Continue Shopping
        </Link>
      </m.div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <StorefrontShell>
      <Suspense fallback={<div className="py-20 text-center text-sm">Loading receipt...</div>}>
        <SuccessInner />
      </Suspense>
    </StorefrontShell>
  );
}
