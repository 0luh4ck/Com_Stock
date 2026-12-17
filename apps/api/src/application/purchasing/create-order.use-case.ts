import type { CreatePurchaseOrder, PurchaseOrder } from '@stock/shared';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';
import type { StockDeps } from '../stock/stock-deps.js';
import { assertOrderLines, assertSupplier, resolveOrderCurrency } from './order-validation.js';

function orderNumber(deps: StockDeps): string {
  return `PO-${deps.clock.now().getUTCFullYear()}-${deps.newId().slice(0, 8).toUpperCase()}`;
}

export function createCreatePurchaseOrder(deps: StockDeps) {
  return (input: CreatePurchaseOrder, actor: Actor): Promise<PurchaseOrder> =>
    deps.unitOfWork.run(async (context) => {
      await assertSupplier(context, input.supplierId);
      await assertOrderLines(context, input.lines);
      const currencyCode = await resolveOrderCurrency(context, input.currencyCode);
      const { supplierId, expectedAt, lines } = input;
      const data = { number: orderNumber(deps), supplierId, currencyCode, expectedAt, lines };
      const order = await context.purchaseOrders.create({ ...data, createdById: actor.userId });
      const change = {
        entityType: 'PurchaseOrder',
        entityId: order.id,
        action: 'PURCHASE_ORDER_CREATED',
      };
      await recordChange(context, actor, { ...change, after: { ...order } });
      return order;
    });
}
