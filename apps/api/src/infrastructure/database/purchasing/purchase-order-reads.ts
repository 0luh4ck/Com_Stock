import type { PurchaseOrderStore } from '../../../domain/purchasing/purchasing-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { listPurchaseOrders } from './purchase-order-list.query.js';
import { ORDER_SELECT, toPurchaseOrder } from './purchase-order-select.js';

type OrderReads = Pick<PurchaseOrderStore, 'findById' | 'lock' | 'list'>;

export function createPurchaseOrderReads(db: DatabaseClient): OrderReads {
  return {
    list: (query) => listPurchaseOrders(db, query),
    findById: async (id) => {
      const row = await db.purchaseOrder.findUnique({ where: { id }, select: ORDER_SELECT });
      return row ? toPurchaseOrder(row) : null;
    },
    lock: async (id) => {
      await db.$queryRaw`SELECT id FROM purchase_orders WHERE id = ${id}::uuid FOR UPDATE`;
    },
  };
}
