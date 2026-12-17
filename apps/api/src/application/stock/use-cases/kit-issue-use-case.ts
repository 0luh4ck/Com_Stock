import type { KitIssueInput, MovementResult, ProductDetail } from '@stock/shared';
import { ExactDecimal } from '../../../domain/shared/decimal.js';
import { UnprocessableError } from '../../../domain/shared/errors.js';
import { resolveOccurredAt } from '../../../domain/stock/movement-date.js';
import type { TransactionContext } from '../../../domain/shared/unit-of-work.js';
import type { Actor } from '../../shared/actor.js';
import { recordChange } from '../../shared/entity-audit.js';
import { executeBatch } from '../batch/execute-batch.js';
import type { PlannedMovement } from '../batch/planned-movement.js';
import { assertBin } from '../resolve/resolve-placement.js';
import type { StockDeps } from '../stock-deps.js';

function componentMovements(kit: ProductDetail, input: KitIssueInput): PlannedMovement[] {
  return kit.components.map((component) => ({
    type: 'OUT',
    productId: component.componentId,
    locationId: input.locationId,
    quantity: new ExactDecimal(component.quantity).mul(input.quantity),
    unitCost: null,
    currencyCode: null,
    partyId: null,
    reference: input.reference ?? kit.sku,
    note: input.note ?? null,
  }));
}

async function loadKit(context: TransactionContext, kitId: string): Promise<ProductDetail> {
  const kit = await context.products.findDetail(kitId);
  if (!kit?.isKit || kit.components.length === 0) {
    throw new UnprocessableError('Kit introuvable, archivé ou sans composants');
  }
  return kit;
}

async function auditKit(
  context: TransactionContext,
  actor: Actor,
  kit: ProductDetail,
  result: MovementResult,
  quantity: string,
): Promise<void> {
  const change = { entityType: 'Product', entityId: kit.id, action: 'STOCK_KIT_ISSUED' };
  const after = { groupReference: result.groupReference, quantity };
  await recordChange(context, actor, { ...change, after });
}

export function createRecordKitIssue(deps: StockDeps) {
  return (input: KitIssueInput, actor: Actor): Promise<MovementResult> =>
    deps.unitOfWork.run(async (context) => {
      const occurredAt = resolveOccurredAt(input.occurredAt, deps.clock.now());
      const kit = await loadKit(context, input.kitId);
      await assertBin(context, input.locationId);
      const movements = componentMovements(kit, input);
      const batch = { groupReference: deps.newId(), occurredAt, movements };
      const result = await executeBatch(context, actor, batch);
      await auditKit(context, actor, kit, result, input.quantity);
      return result;
    });
}
