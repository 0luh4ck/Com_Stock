import type { InventoryStore } from '../../../domain/inventory/inventory-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { createInventoryReads } from './inventory-reads.js';
import { INVENTORY_SELECT, toInventory } from './inventory-select.js';

export function createInventoryStore(db: DatabaseClient): InventoryStore {
  const select = INVENTORY_SELECT;
  return {
    ...createInventoryReads(db),
    create: async (data) => toInventory(await db.inventorySession.create({ data, select })),
    markCounting: async (id, at) => {
      const data = { status: 'COUNTING', startedAt: at } as const;
      return toInventory(await db.inventorySession.update({ where: { id }, data, select }));
    },
    markValidated: async (id, userId, at) => {
      const data = { status: 'VALIDATED', validatedById: userId, validatedAt: at } as const;
      return toInventory(await db.inventorySession.update({ where: { id }, data, select }));
    },
  };
}
