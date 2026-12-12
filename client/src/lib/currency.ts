export type CurrencyCode = 'BDT' | 'USD' | 'EUR';

const RATES: Record<CurrencyCode, number> = {
  BDT: 1,
  USD: 0.0083,
  EUR: 0.0077,
};

const SYMBOLS: Record<CurrencyCode, string> = {
  BDT: '৳',
  USD: '$',
  EUR: '€',
};

export function formatMoney(amountBdt: number | string, currency: CurrencyCode = 'BDT'): string {
  const numeric = typeof amountBdt === 'string' ? parseFloat(amountBdt) : amountBdt;
  const safe = Number.isFinite(numeric) ? numeric : 0;
  const converted = safe * RATES[currency];
  if (currency === 'BDT') {
    return `${SYMBOLS.BDT}${Math.round(converted).toLocaleString('en-US')}`;
  }
  return `${SYMBOLS[currency]}${converted.toFixed(2)}`;
}
