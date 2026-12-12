'use client';

import { useUiStore } from '@/stores/uiStore';

export function Price({
  amount,
  className = '',
}: {
  amount: number | string;
  className?: string;
}) {
  const currency = useUiStore((s) => s.currency);
  const num = Number(amount || 0);

  if (currency === 'USD') {
    const usd = num / 120;
    return (
      <span className={`tabular-nums ${className}`}>
        ${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </span>
    );
  }

  return (
    <span className={`tabular-nums ${className}`}>
      ৳{Math.round(num).toLocaleString('en-US')}
    </span>
  );
}
