import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { StorefrontShell } from '@/components/layout/StorefrontShell';

export const metadata: Metadata = {
  title: 'About Rosher',
  description: 'Independent fashion houses, natural fibers, and small-batch craftsmanship.',
};

export default function AboutPage() {
  return (
    <StorefrontShell>
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-16 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end border-b border-[#E7E5DF] pb-12">
          <div className="lg:col-span-7 space-y-4">
            <p className="kicker text-[#8C6239]">OUR PHILOSOPHY</p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#141416] leading-tight">
              Considered fashion, curated from independent studios.
            </h1>
          </div>
          <div className="lg:col-span-5 text-sm text-[#52525B] leading-relaxed">
            Rosher connects discerning buyers directly with vetted apparel ateliers. Every garment is produced in measured batches with transparent fabric provenance and fair studio payouts.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { num: '01', title: 'Small-Batch Craft', desc: 'Independent labels producing limited seasonal runs rather than mass overstock.' },
            { num: '02', title: 'Natural Textiles', desc: 'Organic linen, hand-spun khadi, mulberry silk, and traceable merino wool.' },
            { num: '03', title: 'Protected Escrow', desc: 'Every payment is held securely until delivery and our 7-day return window clear.' },
          ].map((item) => (
            <div key={item.num} className="border border-[#E7E5DF] bg-white p-8 space-y-4">
              <span className="font-display text-2xl text-[#8C6239]">{item.num}</span>
              <h2 className="font-display text-xl font-semibold text-[#141416]">{item.title}</h2>
              <p className="text-sm text-[#52525B] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="relative aspect-[21/9] w-full overflow-hidden bg-[#141416]">
          <Image
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&auto=format&fit=crop"
            alt="Rosher Studio"
            fill
            sizes="100vw"
            className="object-cover opacity-75"
          />
          <div className="relative z-10 flex h-full flex-col justify-end p-8 sm:p-12 text-white">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">Explore Partner Houses</h2>
            <div className="mt-4">
              <Link href="/vendors" className="inline-flex h-10 items-center bg-[#FAF9F6] px-6 text-xs font-medium uppercase tracking-[0.08em] text-[#141416]">
                View Directory
              </Link>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
