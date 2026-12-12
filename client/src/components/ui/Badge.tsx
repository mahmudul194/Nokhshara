import type { ReactNode } from 'react';
import { clsx } from 'clsx';

type BadgeTone = 'neutral' | 'bronze' | 'sage' | 'crimson' | 'amber' | 'ink';

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  const tones: Record<BadgeTone, string> = {
    neutral: 'bg-[#F4F3EF] text-[#141416] border-[#E7E5DF]',
    bronze: 'bg-[#FAF9F6] text-[#8C6239] border-[#D6C3A5]',
    sage: 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]',
    crimson: 'bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3]',
    amber: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
    ink: 'bg-[#141416] text-white border-[#141416]',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] border',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
