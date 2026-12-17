import type { Movement, MovementResult } from '@stock/shared';
import { periodOf } from '../../../domain/stock/movement-date.js';
import { PeriodClosedError } from '../../../domain/stock/stock-errors.js';
import type { TransactionContext } from '../../../domain/shared/unit-of-work.js';
import type { Actor } from '../../shared/actor.js';
import { recordChange } from '../../shared/entity-audit.js';
import { evaluateAlerts } from '../../alerts/evaluate-alerts.js';
import { selectStrategy } from '../../valuation/select-strategy.js';
import { applyMovement } from './apply-movement.js';
import type { MovementBatch } from './planned-movement.js';

async function assertPeriodOpen(context: TransactionContext, at: Date): Promise<void> {
  await context.periods.lockShared();
  const { year, month } = periodOf(at);
  if (await context.periods.isClosed(year, month)) throw new PeriodClosedError(year, month);
}

async function lockAll(context: TransactionContext, batch: MovementBatch): Promise<void> {
  await context.stockLevels.lock(batch.movements);
  await context.valuations.lock(batch.movements.map((movement) => movement.productId));
}

async function auditMovement(
  context: TransactionContext,
  actor: Actor,
  movement: Movement,
): Promise<void> {
  const change = {
    entityType: 'StockMovement',
    entityId: movement.id,
    action: `STOCK_${movement.type}`,
  };
  await recordChange(context, actor, { ...change, after: { ...movement } });
}

async function applyAll(
  context: TransactionContext,
  actor: Actor,
  batch: MovementBatch,
): Promise<Movement[]> {
  const strategy = await selectStrategy(context);
  const movements: Movement[] = [];
  for (const planned of batch.movements) {
    const { occurredAt, groupReference } = batch;
    const previous = movements.at(-1) ?? null;
    const movement = await applyMovement(
      context,
      { actor, strategy, occurredAt, groupReference, previous },
      planned,
    );
    await auditMovement(context, actor, movement);
    movements.push(movement);
  }
  return movements;
}

export async function executeBatch(
  context: TransactionContext,
  actor: Actor,
  batch: MovementBatch,
): Promise<MovementResult> {
  await assertPeriodOpen(context, batch.occurredAt);
  await lockAll(context, batch);
  const movements = await applyAll(context, actor, batch);
  await evaluateAlerts(context, batch.movements, batch.occurredAt);
  return { groupReference: batch.groupReference, movements };
}
