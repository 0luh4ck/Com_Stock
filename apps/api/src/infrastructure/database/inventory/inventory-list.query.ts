import type { Inventory, InventoryListQuery } from '@stock/shared';
import type { Page } from '../../../domain/shared/entity-store.js';
import type { DatabaseClient } from '../database-client.js';
import { pageArguments } from '../paging.js';
import { INVENTORY_SELECT, toInventory } from './inventory-select.js';

export async function listInventories(
  db: DatabaseClient,
  query: InventoryListQuery,
): Promise<Page<Inventory>> {
  const where = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.warehouseId ? { warehouseId: query.warehouseId } : {}),
  };
  const [rows, total] = await Promise.all([
    db.inventorySession.findMany({
      where,
      select: INVENTORY_SELECT,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      ...pageArguments(query),
    }),
    db.inventorySession.count({ where }),
  ]);
  return { items: rows.map(toInventory), total };
}
