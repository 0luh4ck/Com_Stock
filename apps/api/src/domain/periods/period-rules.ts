import { indexOf, keyOfDate, nextKey, type PeriodKey } from './period-keys.js';

export type ClosureViolation =
  | { readonly kind: 'ORDER'; readonly message: string }
  | { readonly kind: 'UNFINISHED'; readonly message: string };

function orderViolation(
  candidate: PeriodKey,
  lastClosed: PeriodKey | null,
  earliestActivity: Date | null,
): ClosureViolation | null {
  if (lastClosed !== null) {
    const expected = indexOf(nextKey(lastClosed));
    const message = 'La clôture doit suivre immédiatement la dernière période clôturée';
    return indexOf(candidate) === expected ? null : { kind: 'ORDER', message };
  }
  const early =
    earliestActivity !== null && indexOf(keyOfDate(earliestActivity)) < indexOf(candidate);
  const message = 'Des mouvements existent dans des périodes antérieures non clôturées';
  return early ? { kind: 'ORDER', message } : null;
}

export function findClosureViolation(
  candidate: PeriodKey,
  lastClosed: PeriodKey | null,
  earliestActivity: Date | null,
  now: Date,
): ClosureViolation | null {
  if (indexOf(candidate) >= indexOf(keyOfDate(now))) {
    return { kind: 'UNFINISHED', message: 'Seul un mois terminé peut être clôturé' };
  }
  return orderViolation(candidate, lastClosed, earliestActivity);
}

export function monthsOfYearToClose(
  year: number,
  lastClosed: PeriodKey | null,
): readonly PeriodKey[] {
  const first = lastClosed === null ? { year, month: 1 } : nextKey(lastClosed);
  const months: PeriodKey[] = [];
  for (let key = first; key.year === year; key = nextKey(key)) months.push(key);
  return months;
}
