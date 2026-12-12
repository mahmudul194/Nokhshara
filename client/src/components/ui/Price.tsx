'use client';

import { formatMoney } from '@/lib/currency';
import { useUiStore } from '@/stores/uiStore';
import { clsx } from 'clsx';

export function Price({
  amount,
  compareAt,
  className,
}: {
  amount: number | string;
  compareAt?: number | string | null;
  className?: string;
}) {
  const currency = useUiStore((s) => s.currency);
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  const numericCompare =
    compareAt !== undefined && compareAt !== null
      ? typeof compareAt === 'string'
        ? parseFloat(compareAt)
        : compareAt
      : null;

  const hasDiscount = numericCompare !== null && numericCompare > numericAmount;

  return (
    <span className={clsx('inline-flex items-baseline gap-2 tabular-nums', className)}>
      <span className={clsx('font-medium', hasDiscount ? 'text-[#9F1239]' : 'text-[#141416]')}>
        {formatMoney(numericAmount, currency)}
      </span>
      {hasDiscount && (
        <span className="text-xs text-[#71717A] line-through">
          {formatMoney(numericCompare, currency)}
        </span>
      )}
    </span>
  );
}
