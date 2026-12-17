import { Decimal } from 'decimal.js';

export const ExactDecimal = Decimal.clone({
  precision: 50,
  rounding: Decimal.ROUND_HALF_UP,
  toExpNeg: -50,
  toExpPos: 50,
});

export type { Decimal };

export const MONEY_DECIMALS = 4;
export const QUANTITY_DECIMALS = 3;

export function toMoney(value: Decimal): Decimal {
  return value.toDecimalPlaces(MONEY_DECIMALS, Decimal.ROUND_HALF_UP);
}
