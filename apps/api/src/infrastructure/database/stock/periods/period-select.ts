import type { Period } from '@stock/shared';

export const PERIOD_SELECT = {
  year: true,
  month: true,
  status: true,
  closedAt: true,
  closedById: true,
} as const;

interface PeriodRow {
  readonly year: number;
  readonly month: number;
  readonly status: 'OPEN' | 'CLOSED';
  readonly closedAt: Date | null;
  readonly closedById: string | null;
}

export function toPeriod(row: PeriodRow): Period {
  return { ...row, closedAt: row.closedAt?.toISOString() ?? null };
}
