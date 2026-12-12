'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { apiFetch } from '@/lib/api';

const PAYMENT_BADGES = ['Visa', 'Mastercard', 'Stripe', 'SSLCommerz', 'bKash', 'Nagad', 'COD'];

export function SiteFooter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch<{ welcomeCoupon: string }>('/newsletter/subscribe', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setStatus(`Subscribed. Use code ${res.welcomeCoupon || 'WELCOME10'} for 10% off your first order.`);
      setEmail('');
    } catch {
      setStatus('Subscribed. Use code WELCOME10 for 10% off your first order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="border-t border-[#E7E5DF] bg-[#141416] text-[#FAF9F6]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-16 space-y-14">
        {/* Newsletter strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-b border-white/15 pb-12">
          <div className="lg:col-span-6 space-y-2">
            <p className="kicker text-[#D6C3A5]">EDITORIAL DISPATCH</p>
            <h2 className="font-display text-2xl sm:text-3xl font-medium">
              Receive seasonal lookbooks &amp; 10% off your first order.
            </h2>
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center">
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="h-11 flex-1 border border-white/25 bg-white/5 px-4 text-sm text-white placeholder:text-white/50 focus:border-[#D6C3A5] focus:outline-none"
              />
              <Button
                type="submit"
                loading={loading}
                className="bg-[#FAF9F6] text-[#141416] hover:bg-[#D6C3A5] h-11 px-7"
              >
                Subscribe
              </Button>
            </form>
            {status && <p className="mt-2 text-xs text-[#D6C3A5]">{status}</p>}
          </div>
        </div>

        {/* 4-column footer links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <p className="kicker text-[#D6C3A5]">Shop Categories</p>
            <ul className="space-y-2 text-white/75">
              <li><Link href="/collections/men" className="hover:text-white">Menswear</Link></li>
              <li><Link href="/collections/women" className="hover:text-white">Womenswear</Link></li>
              <li><Link href="/collections/ethnic-festive" className="hover:text-white">Ethnic &amp; Festive</Link></li>
              <li><Link href="/collections/outerwear" className="hover:text-white">Outerwear</Link></li>
              <li><Link href="/collections/footwear" className="hover:text-white">Footwear</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="kicker text-[#D6C3A5]">Customer Care</p>
            <ul className="space-y-2 text-white/75">
              <li><Link href="/track-order" className="hover:text-white">Track Order</Link></li>
              <li><Link href="/faq" className="hover:text-white">FAQ &amp; Sizing</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact Studio</Link></li>
              <li><Link href="/account/orders" className="hover:text-white">Returns &amp; Exchanges</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="kicker text-[#D6C3A5]">Vendor Hub</p>
            <ul className="space-y-2 text-white/75">
              <li><Link href="/vendors" className="hover:text-white">Partner Houses</Link></li>
              <li><Link href="/vendor/register" className="hover:text-white">Become a Vendor</Link></li>
              <li><Link href="/vendor/dashboard" className="hover:text-white">Seller Portal</Link></li>
              <li><Link href="/about" className="hover:text-white">About Rosher</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="kicker text-[#D6C3A5]">Legal &amp; Policies</p>
            <ul className="space-y-2 text-white/75">
              <li><Link href="/policies/returns" className="hover:text-white">Return &amp; Exchange Policy</Link></li>
              <li><Link href="/policies/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/policies/terms" className="hover:text-white">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar with payment badges */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-white/15 pt-8 text-xs text-white/60">
          <div className="flex flex-wrap items-center gap-2">
            {PAYMENT_BADGES.map((badge) => (
              <span
                key={badge}
                className="border border-white/20 px-2.5 py-1 text-[10px] uppercase tracking-[0.06em] text-white/80"
              >
                {badge}
              </span>
            ))}
          </div>
          <p>&copy; {new Date().getFullYear()} ROSHER. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
