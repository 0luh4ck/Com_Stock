import type { Inventory, InventoryValidation } from '@stock/shared';
import { assertTransition } from '../../domain/inventory/inventory-rules.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';
import { executeBatch } from '../stock/batch/execute-batch.js';
import type { StockDeps } from '../stock/stock-deps.js';
import { adjustmentsOf, batchOf, saveVariances } from './inventory-adjustments.js';
import { loadLockedInventory } from './load-inventory.js';

async function auditValidation(
  context: TransactionContext,
  actor: Actor,
  inventoryId: string,
  after: { readonly lines: number; readonly adjustments: number },
): Promise<void> {
  const change = {
    entityType: 'InventorySession',
    entityId: inventoryId,
    action: 'INVENTORY_VALIDATED',
  };
  await recordChange(context, actor, { ...change, after });
}

function markValidated(
  context: TransactionContext,
  deps: StockDeps,
  actor: Actor,
  id: string,
): Promise<Inventory> {
  return context.inventories.markValidated(id, actor.userId, deps.clock.now());
}

async function finalize(
  context: TransactionContext,
  deps: StockDeps,
  actor: Actor,
  inventory: Inventory,
): Promise<InventoryValidation> {
  const lines = await context.inventoryLines.listCounted(inventory.id);
  const movements = adjustmentsOf(inventory, lines);
  const result = await executeBatch(context, actor, batchOf(deps, movements));
  await saveVariances(context, lines);
  const validated = await markValidated(context, deps, actor, inventory.id);
  const counts = { lines: lines.length, adjustments: movements.length };
  await auditValidation(context, actor, inventory.id, counts);
  return { inventory: validated, movements: result.movements };
}

export function createValidateInventory(deps: StockDeps) {
  return (id: string, actor: Actor): Promise<InventoryValidation> =>
    deps.unitOfWork.run(async (context) => {
      const inventory = await loadLockedInventory(context, id);
      assertTransition(inventory.status, 'VALIDATED');
      return finalize(context, deps, actor, inventory);
    });
}
