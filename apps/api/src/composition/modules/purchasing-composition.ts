import { randomUUID } from 'node:crypto';
import {
  createCancelPurchaseOrder,
  createOrderPurchaseOrder,
} from '../../application/purchasing/change-status.use-cases.js';
import { createCreatePurchaseOrder } from '../../application/purchasing/create-order.use-case.js';
import {
  createGetPurchaseOrder,
  createListPurchaseOrders,
} from '../../application/purchasing/read-order.use-cases.js';
import { createReceivePurchaseOrder } from '../../application/purchasing/receive-order.use-case.js';
import { createUpdatePurchaseOrder } from '../../application/purchasing/update-order.use-case.js';
import type { EntityDeps } from '../../application/shared/entity-deps.js';

export interface PurchasingServices {
  readonly createPurchaseOrder: ReturnType<typeof createCreatePurchaseOrder>;
  readonly updatePurchaseOrder: ReturnType<typeof createUpdatePurchaseOrder>;
  readonly orderPurchaseOrder: ReturnType<typeof createOrderPurchaseOrder>;
  readonly cancelPurchaseOrder: ReturnType<typeof createCancelPurchaseOrder>;
  readonly receivePurchaseOrder: ReturnType<typeof createReceivePurchaseOrder>;
  readonly listPurchaseOrders: ReturnType<typeof createListPurchaseOrders>;
  readonly getPurchaseOrder: ReturnType<typeof createGetPurchaseOrder>;
}

export function createPurchasingServices(base: EntityDeps): PurchasingServices {
  const deps = { ...base, newId: randomUUID };
  return {
    createPurchaseOrder: createCreatePurchaseOrder(deps),
    updatePurchaseOrder: createUpdatePurchaseOrder(base),
    orderPurchaseOrder: createOrderPurchaseOrder(base),
    cancelPurchaseOrder: createCancelPurchaseOrder(base),
    receivePurchaseOrder: createReceivePurchaseOrder(deps),
    listPurchaseOrders: createListPurchaseOrders(base.unitOfWork),
    getPurchaseOrder: createGetPurchaseOrder(base.unitOfWork),
  };
}
