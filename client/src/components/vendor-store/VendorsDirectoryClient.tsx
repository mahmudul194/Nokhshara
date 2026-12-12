'use client';

import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { CurtainLink } from '@/components/motion/CurtainTransition';
import { DrawLine, SlideFromLeft, SlideFromRight } from '@/components/motion/MotionPrimitives';

interface VendorDirectoryItem {
  id: string;
  storeName: string;
  slug: string;
  city?: string | null;
  niche?: string | null;
  bio?: string | null;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  ratingAvg: string;
  _count?: { products: number; followers: number };
}

export function VendorsDirectoryClient({ vendors }: { vendors: VendorDirectoryItem[] }) {
  const [cityFilter, setCityFilter] = useState('All');
  const cities = ['All', ...Array.from(new Set(vendors.map((v) => v.city || 'Dhaka')))];
  const filtered = cityFilter === 'All' ? vendors : vendors.filter((v) => (v.city || 'Dhaka') === cityFilter);

  return (
    <div className="container-monolith py-14 lg:py-20 space-y-12">
      <div className="border-b border-[#D2CFC5] pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <SlideFromLeft>
          <p className="kicker text-[#C84B31]">Verified Houses</p>
          <h1 className="text-page-title mt-2">Atelier Directory</h1>
        </SlideFromLeft>
        <div className="flex flex-wrap gap-2">
          {cities.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCityFilter(c)}
              className={`min-h-[44px] px-4 border text-[14px] font-medium cursor-pointer ${
                cityFilter === c
                  ? 'border-[#1B3B2B] bg-[#1B3B2B] text-[#F5F4F0]'
                  : 'border-[#D2CFC5] bg-[#FFFFFF] text-[#111111]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <DrawLine />

      <div className="divide-y divide-[#D2CFC5] border-b border-[#D2CFC5]">
        {filtered.map((vendor, idx) => {
          const RowReveal = idx % 2 === 0 ? SlideFromLeft : SlideFromRight;
          return (
            <RowReveal key={vendor.id} delay={(idx % 4) * 0.04}>
              <CurtainLink
                href={`/stores/${vendor.slug}`}
                label={vendor.storeName}
                data-cursor="EXPLORE"
                className="group grid grid-cols-1 lg:grid-cols-12 gap-8 py-10 items-center hover:bg-[#EAE8E1]/40 transition-colors"
              >
                <div className="lg:col-span-1 kicker text-[#C84B31] tabular-nums">
                  0{idx + 1}
                </div>
                <div className="lg:col-span-4 relative aspect-[16/10] bg-[#EAE8E1] overflow-hidden">
                  <SafeImage
                    src={vendor.bannerUrl || '/images/vendors/serein-cover.webp'}
                    alt={vendor.storeName}
                    fill
                    sizes="(min-width:1024px) 32vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="lg:col-span-5 space-y-2 transition-transform duration-300 group-hover:-translate-y-0.5">
                  <p className="kicker text-[#1B3B2B]">{vendor.city || 'Dhaka'} · {vendor.niche || 'Apparel'}</p>
                  <h2 className="font-display text-4xl text-[#111111] group-hover:text-[#1B3B2B]">
                    {vendor.storeName}
                  </h2>
                  <p className="text-[16px] text-[#4A4A48] line-clamp-2">{vendor.bio}</p>
                </div>
                <div className="lg:col-span-2 flex lg:flex-col lg:items-end justify-between gap-2">
                  <span className="text-[15px] tabular-nums text-[#111111]">
                    Rating {Number(vendor.ratingAvg || 4.8).toFixed(1)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1B3B2B]">
                    Enter Store <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </CurtainLink>
            </RowReveal>
          );
        })}
      </div>
    </div>
  );
}
