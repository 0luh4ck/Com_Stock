import type { PurchaseOrder } from '@stock/shared';
import type {
  NewOrderLine,
  NewPurchaseOrder,
} from '../../../domain/purchasing/purchasing-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { ORDER_SELECT, toPurchaseOrder } from './purchase-order-select.js';

export function lineRows(lines: readonly NewOrderLine[]) {
  return lines.map((line) => ({
    productId: line.productId,
    quantityOrdered: line.quantity,
    unitCost: line.unitCost,
  }));
}

export async function createPurchaseOrder(
  db: DatabaseClient,
  data: NewPurchaseOrder,
): Promise<PurchaseOrder> {
  const { lines, expectedAt, ...header } = data;
  const created = await db.purchaseOrder.create({
    data: {
      ...header,
      expectedAt: expectedAt === null ? null : new Date(expectedAt),
      lines: { create: lineRows(lines) },
    },
    select: ORDER_SELECT,
  });
  return toPurchaseOrder(created);
}
