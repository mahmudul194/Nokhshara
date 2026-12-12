'use client';

import { useState, type ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';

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
  const [openId, setOpenId] = useState<string | null>(defaultOpenId || null);

  return (
    <div className="divide-y divide-[#D2CFC5] border-y border-[#D2CFC5]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full min-h-[56px] items-center justify-between py-4 text-left text-[16px] font-medium text-[#111111] hover:text-[#1B3B2B] transition-colors cursor-pointer"
            >
              <span>{item.title}</span>
              {isOpen ? <Minus className="h-4 w-4 text-[#C84B31]" /> : <Plus className="h-4 w-4" />}
            </button>
            {isOpen && (
              <div className="pb-5 text-[16px] leading-relaxed text-[#4A4A48]">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
