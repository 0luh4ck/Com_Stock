import type { Inventory, RecordCounts } from '@stock/shared';
import { assertCounting } from '../../domain/inventory/inventory-rules.js';
import { InvalidRequestError } from '../../domain/shared/validation-errors.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';
import type { EntityDeps } from '../shared/entity-deps.js';
import { assertCountable } from './inventory-scope.js';
import { loadLockedInventory } from './load-inventory.js';

type Count = RecordCounts['counts'][number];

function assertNoDuplicate(counts: readonly Count[]): void {
  const keys = new Set(counts.map((count) => `${count.productId}|${count.locationId}`));
  if (keys.size !== counts.length)
    throw new InvalidRequestError('Comptage en double dans la requête');
}

async function applyCount(
  context: TransactionContext,
  inventory: Inventory,
  count: Count,
): Promise<void> {
  const { productId, locationId, quantity } = count;
  const existing = await context.inventoryLines.find(inventory.id, productId, locationId);
  if (!existing) await assertCountable(context, inventory, productId, locationId);
  await context.inventoryLines.upsertCount(inventory.id, productId, locationId, quantity);
}

export function createRecordCounts(deps: EntityDeps) {
  return (id: string, input: RecordCounts, actor: Actor): Promise<Inventory> =>
    deps.unitOfWork.run(async (context) => {
      assertNoDuplicate(input.counts);
      const inventory = await loadLockedInventory(context, id);
      assertCounting(inventory.status);
      for (const count of input.counts) await applyCount(context, inventory, count);
      const change = { entityType: 'InventorySession', entityId: id, action: 'INVENTORY_COUNTED' };
      await recordChange(context, actor, { ...change, after: { counts: input.counts.length } });
      return inventory;
    });
}
