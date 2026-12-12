'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

export function Accordion({
  items,
  defaultOpenId,
}: {
  items: AccordionItem[];
  defaultOpenId?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);

  return (
    <div className="divide-y divide-[#E7E5DF] border-y border-[#E7E5DF]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex min-h-[56px] w-full items-center justify-between py-4 text-left text-base font-medium text-[#141416] hover:text-[#8C6239] transition-colors"
            >
              <span>{item.title}</span>
              <ChevronDown
                className={`h-5 w-5 text-[#52525B] transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="pb-5 text-base text-[#52525B] leading-relaxed">{item.content}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
