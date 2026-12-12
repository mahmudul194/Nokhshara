'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Badge } from '@/components/ui/Badge';

interface VendorCardItem {
  id: string;
  storeName: string;
  slug: string;
  city?: string | null;
  niche?: string | null;
  ratingAvg: string;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  _count: { products: number; followers: number };
}

export function VendorsDirectoryClient({ vendors }: { vendors: VendorCardItem[] }) {
  const [search, setSearch] = useState('');
  const [niche, setNiche] = useState('');

  const niches = useMemo(
    () => Array.from(new Set(vendors.map((v) => v.niche).filter(Boolean))) as string[],
    [vendors],
  );

  const filtered = vendors.filter((v) => {
    const matchQ =
      !search ||
      v.storeName.toLowerCase().includes(search.toLowerCase()) ||
      (v.city || '').toLowerCase().includes(search.toLowerCase());
    const matchNiche = !niche || v.niche === niche;
    return matchQ && matchNiche;
  });

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 py-12 space-y-12">
      {/* S1: Header + Search & Specialty Filter */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E7E5DF] pb-8">
        <div className="space-y-2">
          <p className="kicker text-[#8C6239]">PARTNER DIRECTORY</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141416]">
            Independent Fashion Houses
          </h1>
          <p className="text-sm text-[#52525B] max-w-xl">
            Every atelier on Rosher is vetted for textile provenance, ethical production, and consistent sizing.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search brand or city..."
            className="h-10 border border-[#E7E5DF] bg-white px-3.5 text-sm focus:border-[#141416] focus:outline-none"
          />
          <select
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            className="h-10 border border-[#E7E5DF] bg-white px-3 text-sm"
          >
            <option value="">All Specialties</option>
            {niches.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>

      {/* S2: Featured Houses */}
      <section className="space-y-5">
        <p className="kicker text-[#52525B]">Top Rated Fashion Houses</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {vendors.slice(0, 3).map((v, i) => (
            <Link
              key={v.id}
              href={`/stores/${v.slug}`}
              className="group relative aspect-[16/10] overflow-hidden bg-[#141416]"
            >
              <Image
                src={v.bannerUrl || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900&auto=format&fit=crop'}
                alt={v.storeName}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover opacity-75 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="relative z-10 flex h-full flex-col justify-between p-6 text-white bg-gradient-to-t from-[#141416]/85 via-transparent">
                <div className="flex items-center justify-between">
                  <span className="text-xs tracking-[0.08em] text-[#D6C3A5]">0{i + 1}</span>
                  <Badge tone="bronze">{Number(v.ratingAvg || 4.8).toFixed(1)} ★</Badge>
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold">{v.storeName}</h2>
                  <p className="text-xs text-white/80 mt-0.5">{v.niche}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* S3: All Verified Vendors Grid */}
      <section className="space-y-5">
        <p className="kicker text-[#52525B]">All Verified Stores ({filtered.length})</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((v) => (
            <div key={v.id} className="border border-[#E7E5DF] bg-white p-6 flex flex-col justify-between space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#141416]">{v.storeName}</h3>
                  <p className="text-xs text-[#71717A] mt-0.5">{v.city || 'Dhaka'} &bull; {v.niche}</p>
                </div>
                <Badge tone="sage">Verified</Badge>
              </div>
              <div className="flex items-center justify-between border-t border-[#E7E5DF] pt-4 text-xs text-[#52525B] tabular-nums">
                <span>{v._count.products} Products</span>
                <span>{Number(v.ratingAvg || 4.8).toFixed(1)} ★</span>
                <Link
                  href={`/stores/${v.slug}`}
                  className="font-medium text-[#141416] underline underline-offset-4 hover:text-[#8C6239]"
                >
                  Visit Store
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
