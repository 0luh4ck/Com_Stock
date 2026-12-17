import type { InventoryLine, InventoryLineListQuery } from '@stock/shared';
import type { Page } from '../../../domain/shared/entity-store.js';
import type { DatabaseClient } from '../database-client.js';
import { pageArguments } from '../paging.js';
import { LINE_SELECT, toInventoryLine } from './inventory-select.js';

export async function listLines(
  db: DatabaseClient,
  sessionId: string,
  query: InventoryLineListQuery,
): Promise<Page<InventoryLine>> {
  const where = { sessionId };
  const [rows, total] = await Promise.all([
    db.inventoryLine.findMany({
      where,
      select: LINE_SELECT,
      orderBy: [{ productId: 'asc' }, { locationId: 'asc' }],
      ...pageArguments(query),
    }),
    db.inventoryLine.count({ where }),
  ]);
  return { items: rows.map(toInventoryLine), total };
}
