import type { InventoryStore } from '../../../domain/inventory/inventory-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { listInventories } from './inventory-list.query.js';
import { INVENTORY_SELECT, toInventory } from './inventory-select.js';

type InventoryReads = Pick<InventoryStore, 'list' | 'findById' | 'lock'>;

export function createInventoryReads(db: DatabaseClient): InventoryReads {
  return {
    list: (query) => listInventories(db, query),
    findById: async (id) => {
      const row = await db.inventorySession.findUnique({ where: { id }, select: INVENTORY_SELECT });
      return row ? toInventory(row) : null;
    },
    lock: async (id) => {
      await db.$queryRaw`SELECT id FROM inventory_sessions WHERE id = ${id}::uuid FOR UPDATE`;
    },
  };
}
