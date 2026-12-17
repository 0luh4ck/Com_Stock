import type { PurchaseOrderLine, PurchaseOrderStatus } from '@stock/shared';
import { ExactDecimal } from '../shared/decimal.js';
import { ConflictError, UnprocessableError } from '../shared/errors.js';

const TRANSITIONS: Readonly<Record<PurchaseOrderStatus, readonly PurchaseOrderStatus[]>> = {
  DRAFT: ['ORDERED', 'CANCELLED'],
  ORDERED: ['PARTIAL', 'RECEIVED', 'CANCELLED'],
  PARTIAL: ['PARTIAL', 'RECEIVED'],
  RECEIVED: [],
  CANCELLED: [],
};

export function assertOrderTransition(from: PurchaseOrderStatus, to: PurchaseOrderStatus): void {
  if (!TRANSITIONS[from].includes(to)) {
    throw new ConflictError(`Transition de bon de commande impossible : ${from} vers ${to}`);
  }
}

export function assertReceivableQuantity(line: PurchaseOrderLine, quantity: string): void {
  const received = new ExactDecimal(line.quantityReceived).plus(quantity);
  if (received.gt(line.quantityOrdered)) {
    throw new UnprocessableError('La quantité reçue cumulée dépasse la quantité commandée');
  }
}

export function statusAfterReception(lines: readonly PurchaseOrderLine[]): PurchaseOrderStatus {
  const complete = lines.every((line) =>
    new ExactDecimal(line.quantityReceived).gte(line.quantityOrdered),
  );
  return complete ? 'RECEIVED' : 'PARTIAL';
}
