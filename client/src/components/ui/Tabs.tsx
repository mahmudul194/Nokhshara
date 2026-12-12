'use client';

export interface TabOption {
  id: string;
  label: string;
  count?: number;
}

export function Tabs({
  tabs,
  activeId,
  onChange,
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
            className={`min-h-[48px] px-4 text-[15px] font-medium border-b-2 transition-colors cursor-pointer ${
              active
                ? 'border-[#1B3B2B] text-[#1B3B2B]'
                : 'border-transparent text-[#4A4A48] hover:text-[#111111]'
            }`}
          >
            {tab.label}
            {typeof tab.count === 'number' && (
              <span className="ml-2 text-[13px] tabular-nums text-[#686865]">({tab.count})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
