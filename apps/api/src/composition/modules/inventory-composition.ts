import { randomUUID } from 'node:crypto';
import { createCreateInventory } from '../../application/inventory/create-inventory.use-case.js';
import { createRecordCounts } from '../../application/inventory/record-counts.use-case.js';
import {
  createGetInventory,
  createListInventories,
  createListInventoryLines,
} from '../../application/inventory/read-inventory.use-cases.js';
import { createStartInventory } from '../../application/inventory/start-inventory.use-case.js';
import { createValidateInventory } from '../../application/inventory/validate-inventory.use-case.js';
import type { EntityDeps } from '../../application/shared/entity-deps.js';

export interface InventoryServices {
  readonly createInventory: ReturnType<typeof createCreateInventory>;
  readonly startInventory: ReturnType<typeof createStartInventory>;
  readonly recordCounts: ReturnType<typeof createRecordCounts>;
  readonly validateInventory: ReturnType<typeof createValidateInventory>;
  readonly listInventories: ReturnType<typeof createListInventories>;
  readonly getInventory: ReturnType<typeof createGetInventory>;
  readonly listInventoryLines: ReturnType<typeof createListInventoryLines>;
}

export function createInventoryServices(base: EntityDeps): InventoryServices {
  const deps = { ...base, newId: randomUUID };
  return {
    createInventory: createCreateInventory(deps),
    startInventory: createStartInventory(base),
    recordCounts: createRecordCounts(base),
    validateInventory: createValidateInventory(deps),
    listInventories: createListInventories(base.unitOfWork),
    getInventory: createGetInventory(base.unitOfWork),
    listInventoryLines: createListInventoryLines(base.unitOfWork),
  };
}
