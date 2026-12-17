import type { PurchaseOrder, UpdatePurchaseOrder } from '@stock/shared';
import { ConflictError } from '../../domain/shared/errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';
import type { EntityDeps } from '../shared/entity-deps.js';
import { loadLockedOrder, reloadOrder } from './load-order.js';
import { assertOrderLines } from './order-validation.js';

function assertDraft(order: PurchaseOrder): void {
  if (order.status !== 'DRAFT') throw new ConflictError('Seul un brouillon peut être modifié');
}

function auditUpdate(
  context: TransactionContext,
  actor: Actor,
  before: PurchaseOrder,
  after: PurchaseOrder,
): Promise<void> {
  const change = {
    entityType: 'PurchaseOrder',
    entityId: after.id,
    action: 'PURCHASE_ORDER_UPDATED',
  };
  return recordChange(context, actor, { ...change, before: { ...before }, after: { ...after } });
}

export function createUpdatePurchaseOrder(deps: EntityDeps) {
  return (id: string, input: UpdatePurchaseOrder, actor: Actor): Promise<PurchaseOrder> =>
    deps.unitOfWork.run(async (context) => {
      const before = await loadLockedOrder(context, id);
      assertDraft(before);
      if (input.lines !== undefined) {
        await assertOrderLines(context, input.lines);
        await context.purchaseOrders.replaceLines(id, input.lines);
      }
      await context.purchaseOrders.setExpectedAt(id, input.expectedAt ?? before.expectedAt);
      const after = await reloadOrder(context, id);
      await auditUpdate(context, actor, before, after);
      return after;
    });
}
