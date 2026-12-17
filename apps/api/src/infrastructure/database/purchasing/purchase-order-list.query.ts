import type { PurchaseOrder, PurchaseOrderListQuery } from '@stock/shared';
import type { Page } from '../../../domain/shared/entity-store.js';
import type { DatabaseClient } from '../database-client.js';
import { pageArguments } from '../paging.js';
import { ORDER_SELECT, toPurchaseOrder } from './purchase-order-select.js';

export async function listPurchaseOrders(
  db: DatabaseClient,
  query: PurchaseOrderListQuery,
): Promise<Page<PurchaseOrder>> {
  const where = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.supplierId ? { supplierId: query.supplierId } : {}),
  };
  const [rows, total] = await Promise.all([
    db.purchaseOrder.findMany({
      where,
      select: ORDER_SELECT,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      ...pageArguments(query),
    }),
    db.purchaseOrder.count({ where }),
  ]);
  return { items: rows.map(toPurchaseOrder), total };
}
