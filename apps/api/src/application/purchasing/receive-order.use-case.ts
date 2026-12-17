import type { PurchaseOrder, ReceivePurchaseOrder, ReceptionResult } from '@stock/shared';
import {
  assertOrderTransition,
  statusAfterReception,
} from '../../domain/purchasing/order-rules.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { resolveOccurredAt } from '../../domain/stock/movement-date.js';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';
import { executeBatch } from '../stock/batch/execute-batch.js';
import type { StockDeps } from '../stock/stock-deps.js';
import { loadLockedOrder, reloadOrder } from './load-order.js';
import { assertDistinctLines, planAll, type Reception } from './plan-reception.js';

async function settle(
  context: TransactionContext,
  id: string,
  lines: readonly Reception[],
): Promise<PurchaseOrder> {
  for (const line of lines) await context.purchaseOrders.addReceived(line.lineId, line.quantity);
  const updated = await reloadOrder(context, id);
  await context.purchaseOrders.setStatus(id, statusAfterReception(updated.lines), null);
  return reloadOrder(context, id);
}

export function createReceivePurchaseOrder(deps: StockDeps) {
  return (id: string, input: ReceivePurchaseOrder, actor: Actor): Promise<ReceptionResult> =>
    deps.unitOfWork.run(async (context) => {
      assertDistinctLines(input.lines);
      const order = await loadLockedOrder(context, id);
      assertOrderTransition(order.status, 'PARTIAL');
      const movements = await planAll(context, order, input.lines);
      const occurredAt = resolveOccurredAt(input.occurredAt, deps.clock.now());
      const batch = { groupReference: deps.newId(), occurredAt, movements };
      const result = await executeBatch(context, actor, batch);
      const updated = await settle(context, id, input.lines);
      const change = {
        entityType: 'PurchaseOrder',
        entityId: id,
        action: 'PURCHASE_ORDER_RECEIVED',
      };
      await recordChange(context, actor, { ...change, after: { lines: input.lines.length } });
      return { order: updated, movements: result.movements };
    });
}
