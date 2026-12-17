import type { CreateInventory, Inventory } from '@stock/shared';
import type { Actor } from '../shared/actor.js';
import { recordChange } from '../shared/entity-audit.js';
import type { StockDeps } from '../stock/stock-deps.js';
import { assertInventoryScope } from './inventory-scope.js';

function inventoryNumber(deps: StockDeps): string {
  const year = deps.clock.now().getUTCFullYear();
  return `INV-${year}-${deps.newId().slice(0, 8).toUpperCase()}`;
}

export function createCreateInventory(deps: StockDeps) {
  return (input: CreateInventory, actor: Actor): Promise<Inventory> =>
    deps.unitOfWork.run(async (context) => {
      await assertInventoryScope(context, input.warehouseId, input.locationId);
      const number = inventoryNumber(deps);
      const created = await context.inventories.create({
        number,
        ...input,
        createdById: actor.userId,
      });
      const change = {
        entityType: 'InventorySession',
        entityId: created.id,
        action: 'INVENTORY_CREATED',
      };
      await recordChange(context, actor, { ...change, after: { ...created } });
      return created;
    });
}
