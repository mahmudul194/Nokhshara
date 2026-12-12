'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Price } from '@/components/ui/Price';
import { SafeImage } from '@/components/ui/SafeImage';
import { apiFetch } from '@/lib/api';
import { useUiStore } from '@/stores/uiStore';

interface SearchResult {
  products: Array<{
    id: string;
    slug: string;
    title: string;
    basePrice: string;
    vendor: { storeName: string };
    images: Array<{ url: string }>;
  }>;
}

export function PredictiveSearchDrawer() {
  const isOpen = useUiStore((s) => s.isSearchOpen);
  const closeSearch = useUiStore((s) => s.closeSearch);
  const [query, setQuery] = useState('');

  const { data } = useQuery({
    queryKey: ['predictive-search', query],
    queryFn: () => apiFetch<SearchResult>(`/search?q=${encodeURIComponent(query)}`),
    enabled: isOpen && query.trim().length >= 2,
  });

  return (
    <Drawer open={isOpen} onClose={closeSearch} title="Search Archive" side="right">
      <div className="space-y-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#686865]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search garments, fabrics, ateliers..."
            autoFocus
            className="w-full min-h-[52px] border border-[#D2CFC5] bg-[#FFFFFF] pl-11 pr-4 text-[16px] text-[#111111] focus:border-[#1B3B2B] focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <p className="kicker text-[#4A4A48]">Quick Links</p>
          <div className="flex flex-wrap gap-2">
            {['Linen', 'Blazer', 'Trousers', 'Knitwear', 'Leather'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="min-h-[40px] border border-[#D2CFC5] bg-[#FFFFFF] px-4 text-[14px] text-[#111111] hover:border-[#1B3B2B] cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {data?.products && (
          <div className="divide-y divide-[#D2CFC5]">
            {data.products.length === 0 ? (
              <p className="py-8 text-[15px] text-[#4A4A48]">No matching garments found.</p>
            ) : (
              data.products.map((prod) => (
                <Link
                  key={prod.id}
                  href={`/product/${prod.slug}`}
                  onClick={closeSearch}
                  className="flex items-center gap-4 py-4 hover:bg-[#EAE8E1]/50 transition-colors"
                >
                  <div className="relative w-14 aspect-[3/4] bg-[#EAE8E1] shrink-0 overflow-hidden">
                    <SafeImage
                      src={prod.images[0]?.url || '/images/products/shirt-1.webp'}
                      alt={prod.title}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="kicker text-[#4A4A48] truncate">{prod.vendor.storeName}</p>
                    <p className="text-[16px] font-medium text-[#111111] truncate">{prod.title}</p>
                    <Price amount={prod.basePrice} className="text-[15px] text-[#1B3B2B]" />
                  </div>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </Drawer>
  );
}
