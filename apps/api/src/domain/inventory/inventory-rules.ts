import type { InventoryStatus } from '@stock/shared';
import type { Decimal } from '../shared/decimal.js';
import { ConflictError } from '../shared/errors.js';

const ALLOWED_TRANSITIONS: Readonly<Record<InventoryStatus, readonly InventoryStatus[]>> = {
  DRAFT: ['COUNTING'],
  COUNTING: ['VALIDATED'],
  VALIDATED: [],
};

export function varianceOf(theoretical: Decimal, counted: Decimal): Decimal {
  return counted.minus(theoretical);
}

export function assertTransition(from: InventoryStatus, to: InventoryStatus): void {
  if (!ALLOWED_TRANSITIONS[from].includes(to)) {
    throw new ConflictError(`Transition d'inventaire impossible : ${from} vers ${to}`);
  }
}

export function assertCounting(status: InventoryStatus): void {
  if (status !== 'COUNTING') {
    throw new ConflictError('Les comptages ne sont possibles que pendant la phase de comptage');
  }
}
