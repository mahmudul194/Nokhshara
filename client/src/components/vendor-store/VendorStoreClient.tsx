'use client';

import { useState } from 'react';
import Image from 'next/image';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { ProductCard } from '@/components/storefront/ProductCard';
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
  reviews,
}: {
  vendor: StoreVendor;
  initialFollowing: boolean;
  products: ProductSummary[];
  reviews: Array<{ id: string; rating: number; comment: string; user: { fullName: string }; product: { title: string } }>;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [followersCount, setFollowersCount] = useState(vendor._count.followers);
  const [tab, setTab] = useState('all');

  const handleFollow = async () => {
    try {
      const res = await apiFetch<{ following: boolean }>(`/vendors/${vendor.slug}/follow`, {
        method: 'POST',
      });
      setFollowing(res.following);
      setFollowersCount((c) => (res.following ? c + 1 : Math.max(0, c - 1)));
    } catch {
      // Redirect or ignore if unauthenticated
    }
  };

  const filteredProducts = products.filter((p) => {
    if (tab === 'sale') return p.variants.some((v) => v.salePrice !== null);
    if (tab === 'new') return p.isFeatured;
    return true;
  });

  return (
    <div className="pb-16">
      {/* S1: Store Hero Banner */}
      <section className="relative bg-[#141416] text-white">
        <div className="relative h-64 sm:h-80 w-full overflow-hidden">
          <Image
            src={vendor.bannerUrl || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1400&auto=format&fit=crop'}
            alt={vendor.storeName}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-[#141416]/40 to-transparent" />
        </div>
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 pb-8 -mt-16 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="kicker text-[#D6C3A5]">{vendor.city || 'Dhaka'}</span>
              <span className="inline-flex items-center gap-1 text-xs text-[#D6C3A5]">
                <CheckCircle2 className="h-3.5 w-3.5" /> Verified House
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold">{vendor.storeName}</h1>
            <p className="text-sm text-white/80 max-w-xl">{vendor.bio}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs tabular-nums">
            <div>
              <p className="text-white/60 uppercase tracking-[0.06em]">Rating</p>
              <p className="text-base font-semibold mt-0.5">{Number(vendor.ratingAvg || 4.8).toFixed(1)} ★</p>
            </div>
            <div>
              <p className="text-white/60 uppercase tracking-[0.06em]">Ship on Time</p>
              <p className="text-base font-semibold mt-0.5">{Number(vendor.shipOnTimePct || 98).toFixed(0)}%</p>
            </div>
            <div>
              <p className="text-white/60 uppercase tracking-[0.06em]">Followers</p>
              <p className="text-base font-semibold mt-0.5">{followersCount}</p>
            </div>
            <Button
              onClick={handleFollow}
              variant={following ? 'secondary' : 'outline'}
              className="bg-white text-[#141416]"
            >
              {following ? 'Following' : 'Follow Store'}
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 pt-8 space-y-8">
        {/* S2: Store Tabs Bar */}
        <Tabs
          activeId={tab}
          onChange={setTab}
          layoutId="vendor-store-tabs"
          tabs={[
            { id: 'all', label: 'All Items', count: products.length },
            { id: 'new', label: 'New Drops' },
            { id: 'sale', label: 'Sale' },
            { id: 'about', label: 'About Brand' },
            { id: 'reviews', label: 'Store Reviews', count: reviews.length },
          ]}
        />

        {/* S3 & S4: Tab Views */}
        {(tab === 'all' || tab === 'new' || tab === 'sale') && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}

        {tab === 'about' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border border-[#E7E5DF] bg-white p-8">
            <div className="space-y-2">
              <p className="kicker text-[#8C6239]">Brand Story</p>
              <p className="text-sm text-[#52525B] leading-relaxed">{vendor.bio || 'Independent fashion house crafting small-batch garments.'}</p>
            </div>
            <div className="space-y-2">
              <p className="kicker text-[#8C6239]">Sizing Notes</p>
              <p className="text-sm text-[#52525B] leading-relaxed">
                {vendor.sizingNotes || 'Relaxed contemporary cuts. Take your normal size for intended drape.'}
              </p>
            </div>
            <div className="space-y-2">
              <p className="kicker text-[#8C6239]">Return Policy</p>
              <p className="text-sm text-[#52525B] leading-relaxed">
                {vendor.returnPolicy || '14-day complimentary size exchange and 7-day return window on unworn items.'}
              </p>
            </div>
          </div>
        )}

        {tab === 'reviews' && (
          <div className="divide-y divide-[#E7E5DF] border border-[#E7E5DF] bg-white">
            {reviews.length === 0 ? (
              <p className="p-6 text-sm text-[#71717A]">No store reviews yet.</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="p-6 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#141416]">{r.user.fullName}</span>
                    <span className="text-[#8C6239]">{r.rating} ★</span>
                  </div>
                  <p className="text-xs text-[#71717A]">{r.product.title}</p>
                  <p className="text-sm text-[#52525B]">{r.comment}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
