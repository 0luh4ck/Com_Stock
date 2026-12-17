import type { Decimal } from '../shared/decimal.js';

export type AlertDecision = 'OPEN' | 'RESOLVE' | 'NONE';

export function effectiveThreshold(
  levelThreshold: Decimal | null,
  productMinimum: Decimal,
): Decimal {
  return levelThreshold ?? productMinimum;
}

export function decideAlert(
  quantity: Decimal,
  threshold: Decimal,
  hasOpenAlert: boolean,
): AlertDecision {
  const below = threshold.gt(0) && quantity.lt(threshold);
  if (below && !hasOpenAlert) return 'OPEN';
  if (!below && hasOpenAlert) return 'RESOLVE';
  return 'NONE';
}
