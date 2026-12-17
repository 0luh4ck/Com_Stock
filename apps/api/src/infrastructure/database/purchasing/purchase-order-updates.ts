import type { PurchaseOrderStore } from '../../../domain/purchasing/purchasing-ports.js';
import type { DatabaseClient } from '../database-client.js';

type OrderUpdates = Pick<PurchaseOrderStore, 'setExpectedAt' | 'setStatus' | 'addReceived'>;

export function createPurchaseOrderUpdates(db: DatabaseClient): OrderUpdates {
  return {
    setExpectedAt: async (id, expectedAt) => {
      const data = { expectedAt: expectedAt === null ? null : new Date(expectedAt) };
      await db.purchaseOrder.update({ where: { id }, data });
    },
    setStatus: async (id, status, orderedAt) => {
      const data = { status, ...(orderedAt === null ? {} : { orderedAt }) };
      await db.purchaseOrder.update({ where: { id }, data });
    },
    addReceived: async (lineId, quantity) => {
      const data = { quantityReceived: { increment: quantity } };
      await db.purchaseOrderLine.update({ where: { id: lineId }, data });
    },
  };
}
