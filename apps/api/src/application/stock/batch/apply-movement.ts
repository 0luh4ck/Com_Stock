import type { Movement } from '@stock/shared';
import { applyDelta, signedQuantity } from '../../../domain/stock/level-rules.js';
import type { TransactionContext } from '../../../domain/shared/unit-of-work.js';
import type { Actor } from '../../shared/actor.js';
import type { PlannedMovement } from './planned-movement.js';
import type { NewMovement } from '../../../domain/stock/stock-ports.js';
import { priceMovement, type Priced, type PricingStep } from './pricing.js';

export interface MovementStep extends PricingStep {
  readonly actor: Actor;
  readonly groupReference: string;
}

async function adjustLevel(context: TransactionContext, planned: PlannedMovement): Promise<void> {
  const place = { productId: planned.productId, locationId: planned.locationId };
  const current = await context.stockLevels.quantityOf(place);
  const next = applyDelta(current, signedQuantity(planned.type, planned.quantity), place);
  await context.stockLevels.setQuantity(place, next);
}

async function registerReceipt(
  context: TransactionContext,
  step: MovementStep,
  planned: PlannedMovement,
  priced: Priced,
  movement: Movement,
): Promise<void> {
  if (!priced.receiptCost) return;
  await step.strategy.receive(context, {
    productId: planned.productId,
    movementId: movement.id,
    quantity: planned.quantity,
    unitCost: priced.receiptCost,
    receivedAt: step.occurredAt,
  });
}

function toNewMovement(step: MovementStep, planned: PlannedMovement, priced: Priced): NewMovement {
  const { unitCost, currencyCode, exchangeRate, value } = priced;
  const { occurredAt, groupReference } = step;
  const quantity = planned.quantity.toString();
  const createdById = step.actor.userId;
  return {
    ...planned,
    inventorySessionId: planned.inventorySessionId ?? null,
    purchaseOrderLineId: planned.purchaseOrderLineId ?? null,
    quantity,
    unitCost,
    currencyCode,
    exchangeRate,
    value,
    occurredAt,
    groupReference,
    createdById,
  };
}

export async function applyMovement(
  context: TransactionContext,
  step: MovementStep,
  planned: PlannedMovement,
): Promise<Movement> {
  await adjustLevel(context, planned);
  const priced = await priceMovement(context, step, planned);
  const movement = await context.movements.create(toNewMovement(step, planned, priced));
  await registerReceipt(context, step, planned, priced, movement);
  return movement;
}
