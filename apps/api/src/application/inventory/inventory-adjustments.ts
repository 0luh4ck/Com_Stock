import type { Inventory, InventoryLine } from '@stock/shared';
import { varianceOf } from '../../domain/inventory/inventory-rules.js';
import { ExactDecimal } from '../../domain/shared/decimal.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { MovementBatch, PlannedMovement } from '../stock/batch/planned-movement.js';
import type { StockDeps } from '../stock/stock-deps.js';

export function varianceOfLine(line: InventoryLine) {
  return varianceOf(
    new ExactDecimal(line.theoreticalQuantity),
    new ExactDecimal(line.countedQuantity ?? line.theoreticalQuantity),
  );
}

function adjustmentFor(inventory: Inventory, line: InventoryLine): PlannedMovement | null {
  const variance = varianceOfLine(line);
  if (variance.isZero()) return null;
  return {
    type: variance.isPositive() ? 'ADJUSTMENT_IN' : 'ADJUSTMENT_OUT',
    productId: line.productId,
    locationId: line.locationId,
    quantity: variance.abs(),
    unitCost: null,
    currencyCode: null,
    partyId: null,
    reference: inventory.number,
    note: null,
    inventorySessionId: inventory.id,
  };
}

export async function saveVariances(
  context: TransactionContext,
  lines: readonly InventoryLine[],
): Promise<void> {
  for (const line of lines) {
    await context.inventoryLines.saveVariance(line.id, varianceOfLine(line).toString());
  }
}

export function adjustmentsOf(
  inventory: Inventory,
  lines: readonly InventoryLine[],
): PlannedMovement[] {
  return lines.map((line) => adjustmentFor(inventory, line)).filter((planned) => planned !== null);
}

export function batchOf(deps: StockDeps, movements: readonly PlannedMovement[]): MovementBatch {
  return { groupReference: deps.newId(), occurredAt: deps.clock.now(), movements };
}
