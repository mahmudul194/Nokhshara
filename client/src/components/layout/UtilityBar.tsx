'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useUiStore } from '@/stores/uiStore';
import type { CurrencyCode } from '@/lib/currency';

const ANNOUNCEMENTS = [
  'Complimentary Express Shipping over BDT 3,500',
  '14-Day Free Size Exchange across all partner stores',
  'Autumn / Winter Archive 04 — Limited Small-Batch Drops',
];

export function UtilityBar() {
  const [idx, setIdx] = useState(0);
  const currency = useUiStore((s) => s.currency);
  const setCurrency = useUiStore((s) => s.setCurrency);
  const language = useUiStore((s) => s.language);
  const setLanguage = useUiStore((s) => s.setLanguage);

  useEffect(() => {
    const timer = setInterval(() => setIdx((i) => (i + 1) % ANNOUNCEMENTS.length), 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-9 border-b border-[#E7E5DF] bg-[#141416] text-[#FAF9F6] text-[11px]">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-8">
        <p className="truncate tracking-[0.06em] uppercase">{ANNOUNCEMENTS[idx]}</p>

        <div className="hidden md:flex items-center gap-5 shrink-0">
          <div className="flex items-center gap-1.5">
            <label htmlFor="currency-select" className="sr-only">
              Currency
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent text-[11px] uppercase tracking-[0.06em] text-[#FAF9F6] focus:outline-none cursor-pointer"
            >
              <option value="BDT" className="text-[#141416]">BDT (৳)</option>
              <option value="USD" className="text-[#141416]">USD ($)</option>
              <option value="EUR" className="text-[#141416]">EUR (€)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setLanguage(language === 'EN' ? 'BN' : 'EN')}
            className="uppercase tracking-[0.06em] text-[#D6C3A5] hover:text-white transition-colors"
          >
            {language}
          </button>

          <Link href="/track-order" className="uppercase tracking-[0.06em] hover:text-[#D6C3A5] transition-colors">
            Track Order
          </Link>

          <Link href="/vendor/register" className="uppercase tracking-[0.06em] text-[#D6C3A5] hover:text-white transition-colors">
            Become a Vendor
          </Link>
        </div>
      </div>
    </div>
  );
}
