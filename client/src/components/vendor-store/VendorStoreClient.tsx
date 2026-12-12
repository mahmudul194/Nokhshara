'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { ProductCard } from '@/components/storefront/ProductCard';
import { ClipSide, CounterRoll, FadeRise, StepStagger } from '@/components/motion/MotionPrimitives';
import { apiFetch } from '@/lib/api';
import type { ProductSummary } from '@/types/api';

interface StoreVendor {
  id: string;
  storeName: string;
  slug: string;
  bio?: string | null;
  city?: string | null;
  niche?: string | null;
  bannerUrl?: string | null;
  ratingAvg: string;
  shipOnTimePct?: string;
  returnPolicy?: string | null;
  sizingNotes?: string | null;
  _count: { products: number; followers: number };
}

export function VendorStoreClient({
  vendor,
  initialFollowing,
  products,
}: {
  vendor: StoreVendor;
  initialFollowing: boolean;
  products: ProductSummary[];
  reviews?: unknown[];
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [followers, setFollowers] = useState(vendor._count.followers);
  const [tab, setTab] = useState('catalog');

  const toggleFollow = async () => {
    try {
      const res = await apiFetch<{ following: boolean }>(`/vendors/${vendor.slug}/follow`, {
        method: 'POST',
      });
      setFollowing(res.following);
      setFollowers((f) => (res.following ? f + 1 : Math.max(0, f - 1)));
    } catch {
      setFollowing((f) => !f);
    }
  };

  return (
    <div className="container-monolith py-12 lg:py-16 space-y-14">
      {/* 50/50 Monograph Masthead */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 border border-[#D2CFC5] bg-[#FFFFFF]">
        <ClipSide className="lg:col-span-6 relative min-h-[320px] lg:min-h-[440px] bg-[#EAE8E1] overflow-hidden">
          <SafeImage
            src={vendor.bannerUrl || '/images/vendors/serein-cover.webp'}
            alt={vendor.storeName}
            fill
            priority
            sizes="(min-width:1024px) 48vw, 100vw"
            className="object-cover"
          />
        </ClipSide>
        <FadeRise className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2 kicker text-[#1B3B2B]">
              <CheckCircle2 className="h-4 w-4 text-[#C84B31]" />
              Verified Atelier · {vendor.city || 'Dhaka'}
            </div>
            <h1 className="text-page-title text-[#111111]">{vendor.storeName}</h1>
            <p className="text-editorial-lead">{vendor.bio}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D2CFC5] pt-6">
            <div className="flex gap-8 text-[15px] tabular-nums">
              <div>
                <p className="kicker text-[#4A4A48]">Pieces</p>
                <p className="font-semibold text-xl"><CounterRoll value={vendor._count.products} /></p>
              </div>
              <div>
                <p className="kicker text-[#4A4A48]">Followers</p>
                <p className="font-semibold text-xl"><CounterRoll value={followers} /></p>
              </div>
              <div>
                <p className="kicker text-[#4A4A48]">Rating</p>
                <p className="font-semibold text-xl">{Number(vendor.ratingAvg || 4.8).toFixed(1)}</p>
              </div>
            </div>
            <Button variant={following ? 'outline' : 'primary'} onClick={toggleFollow}>
              {following ? 'Following Studio' : 'Follow Studio'}
            </Button>
          </div>
        </FadeRise>
      </section>

      <Tabs
        activeId={tab}
        onChange={setTab}
        tabs={[
          { id: 'catalog', label: 'Studio Catalog', count: products.length },
          { id: 'notes', label: 'Sizing & Return Policy' },
        ]}
      />

      {tab === 'catalog' ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {products.map((p, idx) => (
            <StepStagger key={p.id} index={idx} columns={4}>
              <ProductCard product={p} />
            </StepStagger>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border border-[#D2CFC5] bg-[#FFFFFF] p-8">
          <div className="space-y-2">
            <p className="kicker text-[#1B3B2B]">Studio Sizing Notes</p>
            <p className="text-[16px] text-[#4A4A48] leading-relaxed">
              {vendor.sizingNotes || 'Relaxed architectural cuts. Take your true size for intended drape.'}
            </p>
          </div>
          <div className="space-y-2">
            <p className="kicker text-[#1B3B2B]">Return & Exchange Policy</p>
            <p className="text-[16px] text-[#4A4A48] leading-relaxed">
              {vendor.returnPolicy || '7-day return window and 14-day complimentary size exchange on unworn garments.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
