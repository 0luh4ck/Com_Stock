import type { MovementType } from '@stock/shared';
import { expect, it } from 'vitest';
import { ExactDecimal } from '../../../src/domain/shared/decimal.js';
import { UnprocessableError } from '../../../src/domain/shared/errors.js';
import { applyDelta, isInbound, signedQuantity } from '../../../src/domain/stock/level-rules.js';
import { periodOf, resolveOccurredAt } from '../../../src/domain/stock/movement-date.js';
import { StockInsufficientError } from '../../../src/domain/stock/stock-errors.js';

const decimal = (value: string) => new ExactDecimal(value);
const place = { productId: 'p', locationId: 'l' };
const now = new Date('2026-06-15T12:00:00.000Z');

const INBOUND: readonly MovementType[] = ['IN', 'TRANSFER_IN', 'RETURN_CUSTOMER', 'ADJUSTMENT_IN'];

it('classe les types de mouvement par sens', () => {
  expect(INBOUND.every((type) => isInbound(type))).toBe(true);
  expect(isInbound('OUT')).toBe(false);
  expect(signedQuantity('OUT', decimal('3')).toString()).toBe('-3');
});

it('refuse un stock négatif et accepte exactement zéro', () => {
  expect(applyDelta(decimal('5'), decimal('-5'), place).toString()).toBe('0');
  expect(() => applyDelta(decimal('5'), decimal('-5.001'), place)).toThrow(StockInsufficientError);
});

it('accepte une date passée ou à moins de 5 minutes dans le futur, refuse au-delà', () => {
  expect(resolveOccurredAt(undefined, now)).toBe(now);
  expect(resolveOccurredAt('2026-01-01T00:00:00.000Z', now).getUTCFullYear()).toBe(2026);
  expect(resolveOccurredAt('2026-06-15T12:04:00.000Z', now)).toBeInstanceOf(Date);
  expect(() => resolveOccurredAt('2026-06-15T12:06:00.000Z', now)).toThrow(UnprocessableError);
});

it('détermine la période en UTC', () => {
  expect(periodOf(new Date('2026-12-31T23:59:59.999Z'))).toEqual({ year: 2026, month: 12 });
  expect(periodOf(new Date('2027-01-01T00:00:00.000Z'))).toEqual({ year: 2027, month: 1 });
});
