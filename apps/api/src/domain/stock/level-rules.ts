import type { MovementType } from '@stock/shared';
import type { Decimal } from '../shared/decimal.js';
import { StockInsufficientError } from './stock-errors.js';

const INBOUND_TYPES: readonly MovementType[] = [
  'IN',
  'TRANSFER_IN',
  'RETURN_CUSTOMER',
  'ADJUSTMENT_IN',
];

export function isInbound(type: MovementType): boolean {
  return INBOUND_TYPES.includes(type);
}

export function signedQuantity(type: MovementType, quantity: Decimal): Decimal {
  return isInbound(type) ? quantity : quantity.negated();
}

export function applyDelta(
  current: Decimal,
  delta: Decimal,
  place: { readonly productId: string; readonly locationId: string },
): Decimal {
  const next = current.plus(delta);
  if (next.isNegative()) {
    throw new StockInsufficientError(
      place.productId,
      place.locationId,
      current.toString(),
      delta.negated().toString(),
    );
  }
  return next;
}
