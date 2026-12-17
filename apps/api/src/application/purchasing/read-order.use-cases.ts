import type { PurchaseOrder, PurchaseOrderListQuery } from '@stock/shared';
import type { Page } from '../../domain/shared/entity-store.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';
import { reloadOrder } from './load-order.js';

export function createListPurchaseOrders(unitOfWork: UnitOfWork) {
  return (query: PurchaseOrderListQuery): Promise<Page<PurchaseOrder>> =>
    unitOfWork.run((context) => context.purchaseOrders.list(query));
}

export function createGetPurchaseOrder(unitOfWork: UnitOfWork) {
  return (id: string): Promise<PurchaseOrder> =>
    unitOfWork.run((context) => reloadOrder(context, id));
}
