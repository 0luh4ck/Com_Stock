export interface PeriodKey {
  readonly year: number;
  readonly month: number;
}

export function keyOfDate(date: Date): PeriodKey {
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

export function indexOf(key: PeriodKey): number {
  return key.year * 12 + (key.month - 1);
}

export function nextKey(key: PeriodKey): PeriodKey {
  return key.month === 12 ? { year: key.year + 1, month: 1 } : { ...key, month: key.month + 1 };
}
