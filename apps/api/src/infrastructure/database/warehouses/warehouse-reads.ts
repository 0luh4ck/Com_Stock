import type { WarehouseListQuery } from '@stock/shared';
import type { Prisma } from '../../generated/prisma/client.js';
import type { DatabaseClient } from '../database-client.js';
import { pageArguments } from '../paging.js';

export const WAREHOUSE_SELECT = {
  id: true,
  code: true,
  name: true,
} satisfies Prisma.WarehouseSelect;

async function listWarehouses(db: DatabaseClient, query: WarehouseListQuery) {
  const where = { deletedAt: null };
  const [items, total] = await Promise.all([
    db.warehouse.findMany({
      where,
      select: WAREHOUSE_SELECT,
      orderBy: [{ code: 'asc' }, { id: 'asc' }],
      ...pageArguments(query),
    }),
    db.warehouse.count({ where }),
  ]);
  return { items, total };
}

export function createWarehouseReads(db: DatabaseClient) {
  return {
    findById: (id: string) =>
      db.warehouse.findFirst({ where: { id, deletedAt: null }, select: WAREHOUSE_SELECT }),
    list: (query: WarehouseListQuery) => listWarehouses(db, query),
    hasActiveLocations: async (id: string) =>
      (await db.location.count({ where: { warehouseId: id, deletedAt: null } })) > 0,
  };
}
