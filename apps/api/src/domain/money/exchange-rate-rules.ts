import type { ExchangeRate } from '@stock/shared';

export function referenceRate(currencyCode: string, at: Date): ExchangeRate {
  return { id: currencyCode, currencyCode, rate: '1', effectiveFrom: at.toISOString() };
}
