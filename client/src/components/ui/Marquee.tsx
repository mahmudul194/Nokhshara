'use client';

import type { ReactNode } from 'react';
import { clsx } from 'clsx';

export function Marquee({
  items,
  className,
}: {
  items: ReactNode[];
  className?: string;
}) {
  return (
    <div
      className={clsx(
        'group relative flex overflow-hidden border-y border-[#E7E5DF] bg-[#141416] text-[#FAF9F6] py-2.5 select-none',
        className,
      )}
    >
      <div className="flex shrink-0 items-center gap-8 pr-8 animate-[marquee_28s_linear_infinite] group-hover:[animation-play-state:paused]">
        {items.map((item, idx) => (
          <span key={`a-${idx}`} className="kicker whitespace-nowrap flex items-center gap-8">
            <span>{item}</span>
            <span className="h-1 w-1 rounded-full bg-[#8C6239]" />
          </span>
        ))}
      </div>
      <div
        aria-hidden
        className="flex shrink-0 items-center gap-8 pr-8 animate-[marquee_28s_linear_infinite] group-hover:[animation-play-state:paused]"
      >
        {items.map((item, idx) => (
          <span key={`b-${idx}`} className="kicker whitespace-nowrap flex items-center gap-8">
            <span>{item}</span>
            <span className="h-1 w-1 rounded-full bg-[#8C6239]" />
          </span>
        ))}
      </div>
      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </div>
  );
}
