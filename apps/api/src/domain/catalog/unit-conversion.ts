import type { Decimal } from 'decimal.js';
import { ExactDecimal } from '../shared/decimal.js';
import { DomainError } from '../shared/errors.js';

export class InvalidConversionFactorError extends DomainError {
  constructor() {
    super('VALIDATION_ERROR', 'Le facteur de conversion doit être strictement positif');
  }
}

export function toBaseQuantity(quantity: Decimal.Value, factor: Decimal.Value): Decimal {
  const decimalFactor = new ExactDecimal(factor);
  if (!decimalFactor.isFinite() || decimalFactor.lte(0)) throw new InvalidConversionFactorError();
  return new ExactDecimal(quantity).mul(decimalFactor);
}
