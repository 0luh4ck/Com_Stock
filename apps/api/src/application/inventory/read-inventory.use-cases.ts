import type {
  Inventory,
  InventoryLine,
  InventoryLineListQuery,
  InventoryListQuery,
} from '@stock/shared';
import type { Page } from '../../domain/shared/entity-store.js';
import { NotFoundError } from '../../domain/shared/errors.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';

export function createListInventories(unitOfWork: UnitOfWork) {
  return (query: InventoryListQuery): Promise<Page<Inventory>> =>
    unitOfWork.run((context) => context.inventories.list(query));
}

export function createGetInventory(unitOfWork: UnitOfWork) {
  return (id: string): Promise<Inventory> =>
    unitOfWork.run(async (context) => {
      const inventory = await context.inventories.findById(id);
      if (!inventory) throw new NotFoundError('Inventaire introuvable');
      return inventory;
    });
}

export function createListInventoryLines(unitOfWork: UnitOfWork) {
  return (id: string, query: InventoryLineListQuery): Promise<Page<InventoryLine>> =>
    unitOfWork.run(async (context) => {
      if (!(await context.inventories.findById(id)))
        throw new NotFoundError('Inventaire introuvable');
      return context.inventoryLines.list(id, query);
    });
}
