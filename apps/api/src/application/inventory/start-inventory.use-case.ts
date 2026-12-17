import type { Inventory } from '@stock/shared';
import { assertTransition } from '../../domain/inventory/inventory-rules.js';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';
import type { EntityDeps } from '../shared/entity-deps.js';
import { loadLockedInventory } from './load-inventory.js';

export function createStartInventory(deps: EntityDeps) {
  return (id: string, actor: Actor): Promise<Inventory> =>
    deps.unitOfWork.run(async (context) => {
      const inventory = await loadLockedInventory(context, id);
      assertTransition(inventory.status, 'COUNTING');
      const lines = await context.inventoryLines.freeze(inventory);
      const started = await context.inventories.markCounting(id, deps.clock.now());
      const change = { entityType: 'InventorySession', entityId: id, action: 'INVENTORY_STARTED' };
      await recordChange(context, actor, { ...change, after: { lines } });
      return started;
    });
}
