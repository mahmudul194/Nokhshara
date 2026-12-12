'use client';

import { m } from 'framer-motion';
import { SOFT_SPRING } from '@/lib/motion';

export interface TabOption {
  id: string;
  label: string;
  count?: number;
}

export function Tabs({
  tabs,
  activeId,
  onChange,
  layoutId = 'tabs-active-indicator',
}: {
  tabs: TabOption[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2 border-b border-[#D2CFC5]">
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative min-h-[48px] px-4 text-[15px] font-medium transition-colors cursor-pointer ${
              active ? 'text-[#1B3B2B]' : 'text-[#4A4A48] hover:text-[#111111]'
            }`}
          >
            {tab.label}
            {typeof tab.count === 'number' && (
              <span className="ml-2 text-[13px] tabular-nums text-[#686865]">({tab.count})</span>
            )}
            {active && (
              <m.span
                layoutId={layoutId}
                transition={SOFT_SPRING}
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1B3B2B]"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
