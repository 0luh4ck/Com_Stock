import type { ExchangeRate } from '@stock/shared';

interface RateRow {
  readonly id: string;
  readonly currencyCode: string;
  readonly rate: { toString(): string };
  readonly effectiveFrom: Date;
}

export const RATE_SELECT = {
  id: true,
  currencyCode: true,
  rate: true,
  effectiveFrom: true,
} as const;

export function toRate(row: RateRow): ExchangeRate {
  return { ...row, rate: row.rate.toString(), effectiveFrom: row.effectiveFrom.toISOString() };
}
