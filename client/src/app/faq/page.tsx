'use client';

import { useState } from 'react';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { Accordion } from '@/components/ui/Accordion';

const FAQS = [
  {
    id: 'faq-1',
    title: 'How does multi-vendor shipping work?',
    content:
      'If your bag includes garments from multiple partner studios, each studio dispatches its package independently with its own courier tracking ID visible in your order detail.',
  },
  {
    id: 'faq-2',
    title: 'How do 14-day size exchanges work?',
    content:
      'Within 14 days of delivery, open your order in My Orders and select Exchange Size. We verify live stock for your target size before the studio dispatches your replacement.',
  },
  {
    id: 'faq-3',
    title: 'Which payment methods are supported?',
    content:
      'We support global cards, Apple Pay and Google Pay via Stripe, SSLCommerz, bKash, Nagad, PayPal, and Cash on Delivery (subject to order cap).',
  },
  {
    id: 'faq-4',
    title: 'How do independent brands apply to sell on Nokshara?',
    content:
      'Submit your brand application via the 3-step Vendor Registration wizard with your trade license or NID. Our curation team reviews applications within 2 business days.',
  },
];

export default function FaqPage() {
  const [query, setQuery] = useState('');
  const filtered = FAQS.filter(
    (f) =>
      f.title.toLowerCase().includes(query.toLowerCase()) ||
      f.content.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-3xl px-4 sm:px-8 py-14 space-y-8">
        <div className="space-y-2 border-b border-[#D2CFC5] pb-6">
          <p className="kicker text-[#1B3B2B]">CLIENT CARE</p>
          <h1 className="font-display text-3xl font-semibold text-[#111111]">Frequently Asked Questions</h1>
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions (shipping, exchange, payment...)"
          className="h-11 w-full border border-[#D2CFC5] bg-white px-4 text-sm focus:border-[#111111] focus:outline-none"
        />

        <Accordion items={filtered} defaultOpenId="faq-1" />
      </div>
    </StorefrontShell>
  );
}
