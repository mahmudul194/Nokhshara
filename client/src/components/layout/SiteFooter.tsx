'use client';

import Link from 'next/link';
import { Reveal } from '@/components/motion/MotionPrimitives';

export function SiteFooter() {
  return (
    <footer className="bg-[#161A18] text-[#F5F4F0] border-t border-[#2A302C]">
      <div className="container-monolith py-16 lg:py-24 space-y-16">
        <Reveal>
          <div className="border-b border-[#2A302C] pb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <p className="font-display text-[clamp(3.5rem,10vw,9rem)] leading-[0.88] tracking-[-0.04em] text-[#F5F4F0]">
              NOKSHARA
            </p>
            <p className="max-w-md text-[16px] text-[#C5C3BA] leading-relaxed">
              Independent fashion houses, breathable natural textiles, and direct studio fulfillment across Bangladesh.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="space-y-4">
            <p className="kicker text-[#C84B31]">01 / Archive</p>
            <ul className="space-y-3 text-[15px] text-[#DFDDD4]">
              <li><Link href="/shop" className="hover:text-white transition-colors">Full Catalog</Link></li>
              <li><Link href="/collections/men" className="hover:text-white transition-colors">Menswear</Link></li>
              <li><Link href="/collections/women" className="hover:text-white transition-colors">Womenswear</Link></li>
              <li><Link href="/collections/footwear" className="hover:text-white transition-colors">Footwear</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <p className="kicker text-[#C84B31]">02 / Ateliers</p>
            <ul className="space-y-3 text-[15px] text-[#DFDDD4]">
              <li><Link href="/vendors" className="hover:text-white transition-colors">Brand Directory</Link></li>
              <li><Link href="/vendor/register" className="hover:text-white transition-colors">Apply as Vendor</Link></li>
              <li><Link href="/vendor/dashboard" className="hover:text-white transition-colors">Seller Portal</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">Our Manifesto</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <p className="kicker text-[#C84B31]">03 / Client Care</p>
            <ul className="space-y-3 text-[15px] text-[#DFDDD4]">
              <li><Link href="/track-order" className="hover:text-white transition-colors">Track Order</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Concierge</Link></li>
              <li><Link href="/account" className="hover:text-white transition-colors">Customer Portal</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <p className="kicker text-[#C84B31]">04 / Policies</p>
            <ul className="space-y-3 text-[15px] text-[#DFDDD4]">
              <li><Link href="/policies/returns" className="hover:text-white transition-colors">7-Day Returns & 14-Day Exchange</Link></li>
              <li><Link href="/policies/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/policies/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#2A302C] pt-8 flex flex-wrap items-center justify-between gap-4 text-[14px] text-[#9A9890]">
          <p>© {new Date().getFullYear()} NOKSHARA MARKETPLACE. ALL RIGHTS RESERVED.</p>
        </div>
      </div>
    </footer>
  );
}
