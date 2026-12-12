import type { ReactNode } from 'react';

export type BadgeVariant =
  | 'neutral'
  | 'pine'
  | 'terracotta'
  | 'success'
  | 'sale'
  | 'warning'
  | 'accent'
  | 'danger';

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-[#EAE8E1] text-[#111111] border-[#D2CFC5]',
  pine: 'bg-[#1B3B2B] text-[#F5F4F0] border-[#1B3B2B]',
  terracotta: 'bg-[#C84B31] text-white border-[#C84B31]',
  accent: 'bg-[#1B3B2B] text-[#F5F4F0] border-[#1B3B2B]',
  success: 'bg-[#E8F2E9] text-[#1B5E20] border-[#B9D8BC]',
  sale: 'bg-[#FBEAE8] text-[#B71C1C] border-[#EABAB5]',
  danger: 'bg-[#FBEAE8] text-[#B71C1C] border-[#EABAB5]',
  warning: 'bg-[#FBF3E4] text-[#8D4E00] border-[#E8CFA1]',
};

export function Badge({
  children,
  variant,
  tone,
  className = '',
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  tone?: string;
  className?: string;
}) {
  const resolved = ((variant || tone || 'neutral') in BADGE_CLASSES
    ? variant || tone || 'neutral'
    : 'neutral') as BadgeVariant;

  return (
    <span
      className={`inline-flex items-center border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] leading-none ${BADGE_CLASSES[resolved]} ${className}`}
    >
      {children}
    </span>
  );
}
