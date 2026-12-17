import type { CreateWarehouse, UpdateWarehouse } from '@stock/shared';
import type { WarehouseStore } from '../../../domain/locations/location-ports.js';
import { withConflictMapping } from '../conflict.js';
import type { DatabaseClient } from '../database-client.js';
import { WAREHOUSE_SELECT, createWarehouseReads } from './warehouse-reads.js';

export function createWarehouseStore(db: DatabaseClient): WarehouseStore {
  return {
    ...createWarehouseReads(db),
    create: (data: CreateWarehouse) =>
      withConflictMapping(
        () => db.warehouse.create({ data, select: WAREHOUSE_SELECT }),
        'Code d’entrepôt déjà utilisé',
      ),
    update: (id: string, patch: UpdateWarehouse) =>
      db.warehouse.update({ where: { id }, data: patch, select: WAREHOUSE_SELECT }),
    archive: async (id: string, at: Date) => {
      await db.warehouse.update({ where: { id }, data: { deletedAt: at } });
    },
  };
}
