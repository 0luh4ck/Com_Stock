import type { PurchaseOrder, ReceivePurchaseOrder } from '@stock/shared';
import { assertReceivableQuantity } from '../../domain/purchasing/order-rules.js';
import { ExactDecimal } from '../../domain/shared/decimal.js';
import { UnprocessableError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { InvalidRequestError } from '../../domain/shared/validation-errors.js';
import type { PlannedMovement } from '../stock/batch/planned-movement.js';
import { assertBin, loadStockableProduct } from '../stock/resolve/resolve-placement.js';

export type Reception = ReceivePurchaseOrder['lines'][number];

async function plan(
  context: TransactionContext,
  order: PurchaseOrder,
  reception: Reception,
): Promise<PlannedMovement> {
  const line = order.lines.find((candidate) => candidate.id === reception.lineId);
  if (!line) throw new UnprocessableError('Ligne absente de ce bon de commande');
  assertReceivableQuantity(line, reception.quantity);
  await loadStockableProduct(context, line.productId);
  await assertBin(context, reception.locationId);
  return plannedReceipt(order, line, reception);
}

function plannedReceipt(
  order: PurchaseOrder,
  line: PurchaseOrder['lines'][number],
  reception: Reception,
): PlannedMovement {
  return {
    type: 'IN',
    productId: line.productId,
    locationId: reception.locationId,
    quantity: new ExactDecimal(reception.quantity),
    unitCost: new ExactDecimal(line.unitCost),
    currencyCode: order.currencyCode,
    partyId: order.supplierId,
    reference: order.number,
    note: null,
    purchaseOrderLineId: line.id,
  };
}

export function assertDistinctLines(lines: readonly Reception[]): void {
  if (new Set(lines.map((line) => line.lineId)).size !== lines.length) {
    throw new InvalidRequestError('Ligne en double dans la réception');
  }
}

export async function planAll(
  context: TransactionContext,
  order: PurchaseOrder,
  lines: readonly Reception[],
): Promise<PlannedMovement[]> {
  const movements: PlannedMovement[] = [];
  for (const line of lines) movements.push(await plan(context, order, line));
  return movements;
}
