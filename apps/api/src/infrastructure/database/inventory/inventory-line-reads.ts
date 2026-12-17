import type { InventoryLineStore } from '../../../domain/inventory/inventory-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { freezeInventory } from './inventory-freeze.js';
import { listLines } from './inventory-line-list.query.js';
import { LINE_SELECT, toInventoryLine } from './inventory-select.js';

type LineReads = Pick<InventoryLineStore, 'freeze' | 'list' | 'find' | 'listCounted'>;

export function createInventoryLineReads(db: DatabaseClient): LineReads {
  const select = LINE_SELECT;
  return {
    freeze: (inventory) => freezeInventory(db, inventory),
    list: (inventoryId, query) => listLines(db, inventoryId, query),
    find: async (sessionId, productId, locationId) => {
      const where = { sessionId_productId_locationId: { sessionId, productId, locationId } };
      const row = await db.inventoryLine.findUnique({ where, select });
      return row ? toInventoryLine(row) : null;
    },
    listCounted: async (sessionId) => {
      const where = { sessionId, countedQuantity: { not: null } };
      const rows = await db.inventoryLine.findMany({ where, select, orderBy: { id: 'asc' } });
      return rows.map(toInventoryLine);
    },
  };
}
