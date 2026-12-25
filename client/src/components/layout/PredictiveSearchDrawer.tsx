'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Loader2, Search } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Price } from '@/components/ui/Price';
import { SafeImage } from '@/components/ui/SafeImage';
import { apiFetch } from '@/lib/api';
import { useUiStore } from '@/stores/uiStore';

interface SearchResult {
  query: string;
  items: Array<{
    id: string;
    slug: string;
    title: string;
    basePrice: string;
    vendor: { storeName: string };
    category?: { name: string } | null;
    images: Array<{ url: string }>;
  }>;
}

const QUICK_TERMS = ['Blazer', 'Jacket', 'Wool', 'Leather', 'Cotton', 'Dress'];

export function PredictiveSearchDrawer() {
  const router = useRouter();
  const isOpen = useUiStore((s) => s.isSearchOpen);
  const closeSearch = useUiStore((s) => s.closeSearch);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 220);
    return () => clearTimeout(t);
  }, [query]);

  const { data, isFetching, isError } = useQuery({
    queryKey: ['predictive-search', debouncedQuery],
    queryFn: () =>
      apiFetch<SearchResult>(`/products/search?q=${encodeURIComponent(debouncedQuery)}`),
    enabled: isOpen && debouncedQuery.length >= 2,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    closeSearch();
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  };

  const results = data?.items ?? [];
  const showSearchState = debouncedQuery.length >= 2;

  return (
    <Drawer open={isOpen} onClose={closeSearch} title="Search Archive" side="right">
      <div className="space-y-6">
        <form onSubmit={handleSubmit} className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#686865]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search garments, fabrics, ateliers..."
            autoFocus
            className="w-full min-h-[52px] border border-[#D2CFC5] bg-[#FFFFFF] pl-11 pr-24 text-[16px] text-[#111111] focus:border-[#1B3B2B] focus:outline-none"
          />
          {query.trim().length > 0 && (
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] px-3 bg-[#1B3B2B] text-[#F5F4F0] text-[13px] font-medium hover:bg-[#132B1F] transition-colors cursor-pointer"
            >
              Search
            </button>
          )}
        </form>

        <div className="space-y-2">
          <p className="kicker text-[#4A4A48]">Quick Links</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQuery(term);
                  setDebouncedQuery(term);
                }}
                className="min-h-[40px] border border-[#D2CFC5] bg-[#FFFFFF] px-4 text-[14px] text-[#111111] hover:border-[#1B3B2B] cursor-pointer transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {showSearchState && isFetching && (
          <div className="flex items-center gap-2 py-6 text-[15px] text-[#4A4A48]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Searching archive...</span>
          </div>
        )}

        {showSearchState && isError && !isFetching && (
          <p className="py-6 text-[15px] text-[#B71C1C]">
            Unable to reach search right now. Please try again.
          </p>
        )}

        {showSearchState && !isFetching && !isError && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#D2CFC5] pb-2">
              <p className="kicker text-[#4A4A48]">
                {results.length} {results.length === 1 ? 'Match' : 'Matches'}
              </p>
              {results.length > 0 && (
                <Link
                  href={`/shop?q=${encodeURIComponent(debouncedQuery)}`}
                  onClick={closeSearch}
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1B3B2B] hover:underline"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>

            {results.length === 0 ? (
              <p className="py-6 text-[15px] text-[#4A4A48]">
                No matching garments found for &ldquo;{debouncedQuery}&rdquo;.
              </p>
            ) : (
              <div className="divide-y divide-[#D2CFC5]">
                {results.map((prod) => (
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
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Drawer>
  );
}
