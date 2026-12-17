import type { PurchaseOrder, PurchaseOrderStatus } from '@stock/shared';
import { assertOrderTransition } from '../../domain/purchasing/order-rules.js';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';
import type { EntityDeps } from '../shared/entity-deps.js';
import { loadLockedOrder, reloadOrder } from './load-order.js';

function createStatusChange(deps: EntityDeps, target: PurchaseOrderStatus, action: string) {
  return (id: string, actor: Actor): Promise<PurchaseOrder> =>
    deps.unitOfWork.run(async (context) => {
      const order = await loadLockedOrder(context, id);
      assertOrderTransition(order.status, target);
      const orderedAt = target === 'ORDERED' ? deps.clock.now() : null;
      await context.purchaseOrders.setStatus(id, target, orderedAt);
      const change = { entityType: 'PurchaseOrder', entityId: id, action };
      await recordChange(context, actor, {
        ...change,
        before: { status: order.status },
        after: { status: target },
      });
      return reloadOrder(context, id);
    });
}

export function createOrderPurchaseOrder(deps: EntityDeps) {
  return createStatusChange(deps, 'ORDERED', 'PURCHASE_ORDER_ORDERED');
}

export function createCancelPurchaseOrder(deps: EntityDeps) {
  return createStatusChange(deps, 'CANCELLED', 'PURCHASE_ORDER_CANCELLED');
}
