import Link from 'next/link';

export default function TypeSpecimenPage() {
  return (
    <main className="min-h-screen bg-[#F5F4F0] text-[#111111] py-16">
      <div className="container-monolith space-y-16">
        <header className="border-b border-[#D2CFC5] pb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="kicker text-[#C84B31]">Design V4 / Type Specimen</p>
            <h1 className="text-page-title mt-3">Instrument Serif & Hanken Grotesk</h1>
          </div>
          <Link
            href="/"
            className="min-h-[48px] px-6 inline-flex items-center border border-[#1B3B2B] text-[#1B3B2B] hover:bg-[#1B3B2B] hover:text-[#F5F4F0] transition-colors text-[15px] font-medium"
          >
            Back to Storefront
          </Link>
        </header>

        <section className="space-y-4 border-b border-[#D2CFC5] pb-12">
          <p className="kicker text-[#4A4A48]">01 / Hero Display — clamp(3.5rem, 11vw, 12rem)</p>
          <p className="text-hero">
            Considered <span className="italic text-[#1B3B2B]">Form</span>
          </p>
        </section>

        <section className="space-y-4 border-b border-[#D2CFC5] pb-12">
          <p className="kicker text-[#4A4A48]">02 / Section Title — clamp(2.5rem, 6vw, 6rem)</p>
          <h2 className="text-section-title">
            Architectural garments for warm climates
          </h2>
        </section>

        <section className="space-y-4 border-b border-[#D2CFC5] pb-12">
          <p className="kicker text-[#4A4A48]">03 / Page Title — clamp(2.25rem, 5vw, 4.75rem)</p>
          <h3 className="text-page-title">Autumn / Winter Archive 04</h3>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-10 border-b border-[#D2CFC5] pb-12">
          <div className="space-y-3">
            <p className="kicker text-[#4A4A48]">04 / Editorial Lead (18px) & Body (16px)</p>
            <p className="text-editorial-lead">
              Small-batch silhouettes woven from hand-loomed linen, organic cotton, and vegetable-tanned leather.
            </p>
            <p className="text-[16px] leading-relaxed text-[#111111]">
              Every garment ships directly from its independent studio with verified fabric provenance, transparent BDT pricing, and a 14-day size exchange guarantee.
            </p>
          </div>

          <div className="space-y-4">
            <p className="kicker text-[#4A4A48]">05 / Tabular Numerals & Bengali Fallback (Hind Siliguri)</p>
            <div className="flex items-baseline gap-6">
              <span className="text-3xl font-medium tabular-nums text-[#111111]">BDT 4,850.00</span>
              <span className="text-lg tabular-nums line-through text-[#686865]">BDT 5,600.00</span>
              <span className="text-sm font-semibold uppercase tracking-[0.12em] text-[#C84B31]">-13%</span>
            </div>
            <p className="font-bengali text-[18px] leading-relaxed text-[#1B3B2B]">
              রশার কালেকশন — হাতে বোনা লিনেন ও খাদি পোশাকের আধুনিক আর্কাইভ। মূল্য ৳৪,৮৫০
            </p>
          </div>
        </section>

        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'Limestone Canvas', hex: '#F5F4F0', text: '#111111' },
            { name: 'Botanical Pine', hex: '#1B3B2B', text: '#F5F4F0' },
            { name: 'Terracotta', hex: '#C84B31', text: '#FFFFFF' },
            { name: 'Obsidian Forest', hex: '#161A18', text: '#F5F4F0' },
          ].map((swatch) => (
            <div
              key={swatch.name}
              style={{ backgroundColor: swatch.hex, color: swatch.text }}
              className="p-6 border border-[#D2CFC5] min-h-[120px] flex flex-col justify-between"
            >
              <span className="kicker">{swatch.name}</span>
              <span className="text-base font-medium tabular-nums">{swatch.hex}</span>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
