import type { InventoryLineStore } from '../../../domain/inventory/inventory-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { createInventoryLineReads } from './inventory-line-reads.js';

export function createInventoryLineStore(db: DatabaseClient): InventoryLineStore {
  return {
    ...createInventoryLineReads(db),
    upsertCount: async (sessionId, productId, locationId, quantity) => {
      const where = { sessionId_productId_locationId: { sessionId, productId, locationId } };
      const create = { sessionId, productId, locationId, theoreticalQuantity: '0' };
      await db.inventoryLine.upsert({
        where,
        create: { ...create, countedQuantity: quantity },
        update: { countedQuantity: quantity },
      });
    },
    saveVariance: async (lineId, variance) => {
      await db.inventoryLine.update({
        where: { id: lineId },
        data: { varianceQuantity: variance },
      });
    },
  };
}
