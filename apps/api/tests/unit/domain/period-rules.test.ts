import { expect, it } from 'vitest';
import { nextKey, keyOfDate } from '../../../src/domain/periods/period-keys.js';
import {
  findClosureViolation,
  monthsOfYearToClose,
} from '../../../src/domain/periods/period-rules.js';

const now = new Date('2026-06-15T12:00:00.000Z');
const march = { year: 2026, month: 3 };

it('passe de décembre à janvier de l’année suivante', () => {
  expect(nextKey({ year: 2026, month: 12 })).toEqual({ year: 2027, month: 1 });
  expect(keyOfDate(new Date('2026-01-01T00:00:00.000Z'))).toEqual({ year: 2026, month: 1 });
});

it('refuse un mois non terminé, le mois courant et un mois futur', () => {
  expect(findClosureViolation({ year: 2026, month: 6 }, null, null, now)?.kind).toBe('UNFINISHED');
  expect(findClosureViolation({ year: 2026, month: 7 }, null, null, now)?.kind).toBe('UNFINISHED');
  expect(findClosureViolation({ year: 2026, month: 5 }, null, null, now)).toBeNull();
});

it('impose de suivre immédiatement la dernière période clôturée', () => {
  expect(findClosureViolation({ year: 2026, month: 4 }, march, null, now)).toBeNull();
  expect(findClosureViolation({ year: 2026, month: 5 }, march, null, now)?.kind).toBe('ORDER');
  expect(findClosureViolation(march, march, null, now)?.kind).toBe('ORDER');
  expect(findClosureViolation({ year: 2026, month: 2 }, march, null, now)?.kind).toBe('ORDER');
});

it('refuse une première clôture qui saute un mois contenant des mouvements', () => {
  const january = new Date('2026-01-10T00:00:00.000Z');
  expect(findClosureViolation(march, null, january, now)?.kind).toBe('ORDER');
  expect(findClosureViolation({ year: 2026, month: 1 }, null, january, now)).toBeNull();
  expect(findClosureViolation(march, null, null, now)).toBeNull();
});

it('liste les mois restants d’une année à clôturer', () => {
  expect(monthsOfYearToClose(2025, null)).toHaveLength(12);
  expect(monthsOfYearToClose(2025, { year: 2025, month: 10 })).toHaveLength(2);
  expect(monthsOfYearToClose(2025, { year: 2025, month: 12 })).toHaveLength(0);
});
