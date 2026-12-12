'use client';

import { m } from 'framer-motion';
import { clsx } from 'clsx';

export interface TabOption {
  id: string;
  label: string;
  count?: number;
}

export function Tabs({
  tabs,
  activeId,
  onChange,
  layoutId = 'rosher-tab-indicator',
  className,
}: {
  tabs: TabOption[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId?: string;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        'flex items-center gap-7 overflow-x-auto scrollbar-minimal border-b border-[#E7E5DF]',
        className,
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={clsx(
              'relative min-h-[44px] pb-3 text-[15px] whitespace-nowrap transition-colors',
              active ? 'font-semibold text-[#141416]' : 'text-[#71717A] hover:text-[#141416]',
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span className="ml-1.5 text-sm text-[#71717A] tabular-nums">({tab.count})</span>
            )}
            {active && (
              <m.span
                layoutId={layoutId}
                className="absolute inset-x-0 bottom-0 h-[2px] bg-[#141416]"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
