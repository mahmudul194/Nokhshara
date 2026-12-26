'use client';

import Link from 'next/link';
import { useUiStore } from '@/stores/uiStore';

export function UtilityBar({ announcementText }: { announcementText?: string }) {
  const currency = useUiStore((s) => s.currency);
  const setCurrency = useUiStore((s) => s.setCurrency);
  const language = useUiStore((s) => s.language);
  const setLanguage = useUiStore((s) => s.setLanguage);

  return (
    <div className="bg-[#161A18] text-[#F5F4F0] border-b border-[#2A302C]">
      <div className="container-monolith flex h-9 items-center justify-between text-[12px] tracking-[0.12em] uppercase">
        <div className="flex items-center gap-2.5 truncate">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C84B31] shrink-0" />
          <span className="truncate">
            {language === 'BN'
              ? '৳৩,৫০০+ অর্ডারে ফ্রি এক্সপ্রেস ডেলিভারি'
              : announcementText?.trim() || 'Complimentary Express Dispatch Over BDT 3,500'}
          </span>
        </div>

        <div className="hidden md:flex items-center gap-5 shrink-0">
          <button
            type="button"
            onClick={() => setCurrency(currency === 'BDT' ? 'USD' : 'BDT')}
            className="hover:text-[#C84B31] transition-colors cursor-pointer"
          >
            {currency}
          </button>
          <span className="text-[#4A4A48]">|</span>
          <button
            type="button"
            onClick={() => setLanguage(language === 'EN' ? 'BN' : 'EN')}
            className="hover:text-[#C84B31] transition-colors cursor-pointer"
          >
            {language}
          </button>
          <span className="text-[#4A4A48]">|</span>
          <Link href="/track-order" className="hover:text-[#C84B31] transition-colors">
            Track Order
          </Link>
          <span className="text-[#4A4A48]">|</span>
          <Link href="/vendor/register" className="text-[#EAE8E1] hover:text-[#C84B31] transition-colors">
            Sell on Nokshara
          </Link>
        </div>
      </div>
    </div>
  );
}
