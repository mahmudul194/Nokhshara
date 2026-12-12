import type { Metadata } from 'next';
import Link from 'next/link';
import { StorefrontShell } from '@/components/layout/StorefrontShell';
import { SafeImage } from '@/components/ui/SafeImage';

export const metadata: Metadata = {
  title: 'About Nokshara',
  description: 'Independent fashion houses, natural fibers, and small-batch craftsmanship.',
};

export default function AboutPage() {
  return (
    <StorefrontShell>
      <div className="container-monolith py-14 lg:py-20 space-y-16">
        <header className="border-b border-[#D2CFC5] pb-10 space-y-4">
          <p className="kicker text-[#C84B31]">01 / Manifesto</p>
          <h1 className="text-hero text-[#111111]">
            Built for <span className="italic text-[#1B3B2B]">permanence</span>.
          </h1>
          <p className="text-editorial-lead max-w-2xl">
            Nokshara unites vetted independent fashion houses across Bangladesh in one transparent, escrow-protected archive.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <aside className="lg:col-span-4 lg:sticky lg:top-28 border border-[#D2CFC5] bg-[#FFFFFF] p-6 space-y-4">
            <p className="kicker text-[#1B3B2B]">Reading Index</p>
            <nav className="space-y-3 text-[15px] text-[#4A4A48]">
              <a href="#provenance" className="block hover:text-[#111111]">01. Textile Provenance</a>
              <a href="#escrow" className="block hover:text-[#111111]">02. Escrow Governance</a>
              <a href="#studios" className="block hover:text-[#111111]">03. Direct Studio Dispatch</a>
            </nav>
            <div className="border-t border-[#D2CFC5] pt-4">
              <Link
                href="/vendors"
                className="inline-flex min-h-[48px] w-full items-center justify-center bg-[#1B3B2B] text-[#F5F4F0] text-[15px] font-medium"
              >
                Explore Verified Ateliers
              </Link>
            </div>
          </aside>

          <div className="lg:col-span-8 space-y-14">
            <div className="relative aspect-[16/9] bg-[#EAE8E1] overflow-hidden">
              <SafeImage
                src="/images/lookbook/editorial-wide.webp"
                alt="Nokshara Studio"
                fill
                priority
                sizes="(min-width:1024px) 60vw, 100vw"
                className="object-cover"
              />
            </div>

            <article id="provenance" className="space-y-4 border-b border-[#D2CFC5] pb-10">
              <p className="kicker text-[#C84B31]">01 / Textile Provenance</p>
              <h2 className="font-display text-4xl text-[#111111]">Small-Batch Natural Fibers</h2>
              <p className="text-[18px] leading-relaxed text-[#4A4A48]">
                Every house on Nokshara works with breathable linen, hand-loomed khadi, organic poplin, and vegetable-tanned leather—producing measured runs rather than seasonal overstock.
              </p>
            </article>

            <article id="escrow" className="space-y-4 border-b border-[#D2CFC5] pb-10">
              <p className="kicker text-[#C84B31]">02 / Escrow Governance</p>
              <h2 className="font-display text-4xl text-[#111111]">Protected Client Settlement</h2>
              <p className="text-[18px] leading-relaxed text-[#4A4A48]">
                Payments are held in platform escrow until delivery is confirmed and the 7-day return window closes, with 14-day complimentary size exchanges across all participating studios.
              </p>
            </article>

            <article id="studios" className="space-y-4">
              <p className="kicker text-[#C84B31]">03 / Direct Studio Dispatch</p>
              <h2 className="font-display text-4xl text-[#111111]">From Atelier to Door</h2>
              <p className="text-[18px] leading-relaxed text-[#4A4A48]">
                Orders split automatically by studio so each atelier packs and ships its own garments with real-time tracking, printable invoices, and verified sizing charts.
              </p>
            </article>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
