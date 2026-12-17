import type { PurchaseOrderStore } from '../../../domain/purchasing/purchasing-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { createPurchaseOrder, lineRows } from './purchase-order-create.js';
import { createPurchaseOrderReads } from './purchase-order-reads.js';
import { createPurchaseOrderUpdates } from './purchase-order-updates.js';

export function createPurchaseOrderStore(db: DatabaseClient): PurchaseOrderStore {
  return {
    ...createPurchaseOrderReads(db),
    ...createPurchaseOrderUpdates(db),
    create: (data) => createPurchaseOrder(db, data),
    replaceLines: async (id, lines) => {
      await db.purchaseOrderLine.deleteMany({ where: { orderId: id } });
      const data = lineRows(lines).map((line) => ({ ...line, orderId: id }));
      await db.purchaseOrderLine.createMany({ data });
    },
  };
}
