'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Price } from '@/components/ui/Price';
import { useUiStore } from '@/stores/uiStore';
import { apiFetch } from '@/lib/api';
import type { ProductSummary } from '@/types/api';

export function PredictiveSearchDrawer() {
  const open = useUiStore((s) => s.isSearchOpen);
  const close = useUiStore((s) => s.closeSearch);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiFetch<{ items: ProductSummary[] }>(
          `/products/search?q=${encodeURIComponent(query)}`,
        );
        setResults(res.items || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query, open]);

  return (
    <Drawer open={open} onClose={close} title="Search Archive" widthClass="max-w-lg">
      <div className="space-y-6">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search linen shirts, blazers, khadi, brands..."
            className="h-11 w-full border border-[#E7E5DF] bg-white pl-10 pr-4 text-sm text-[#141416] focus:border-[#141416] focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between text-xs text-[#71717A]">
          <span>{loading ? 'Searching...' : `${results.length} results`}</span>
          <Link
            href={`/shop${query ? `?q=${encodeURIComponent(query)}` : ''}`}
            onClick={close}
            className="text-[#141416] underline underline-offset-4"
          >
            View all in catalog
          </Link>
        </div>

        <div className="divide-y divide-[#E7E5DF]">
          {results.slice(0, 8).map((item) => (
            <Link
              key={item.id}
              href={`/product/${item.slug}`}
              onClick={close}
              className="flex items-center gap-4 py-3 hover:bg-white transition-colors"
            >
              <div className="relative h-16 w-12 shrink-0 bg-[#F4F3EF]">
                {item.images[0] && (
                  <Image
                    src={item.images[0].url}
                    alt={item.title}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] uppercase tracking-[0.06em] text-[#71717A]">
                  {item.vendor.storeName}
                </p>
                <p className="text-sm font-medium text-[#141416] truncate">{item.title}</p>
                <Price amount={item.basePrice} className="text-xs" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </Drawer>
  );
}
