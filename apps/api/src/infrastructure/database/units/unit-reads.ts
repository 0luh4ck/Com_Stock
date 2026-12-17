import type { UnitListQuery } from '@stock/shared';
import type { DatabaseClient } from '../database-client.js';
import { listUnits } from './unit-list.query.js';
import { UNIT_SELECT } from './unit-select.js';

export function createUnitReads(db: DatabaseClient) {
  return {
    findById: (id: string) =>
      db.unit.findFirst({ where: { id, deletedAt: null }, select: UNIT_SELECT }),
    findManyByIds: (ids: readonly string[]) =>
      db.unit.findMany({ where: { id: { in: [...ids] }, deletedAt: null }, select: UNIT_SELECT }),
    isInUse: async (id: string) =>
      (await db.product.count({ where: { baseUnitId: id, deletedAt: null } })) > 0,
    list: (query: UnitListQuery) => listUnits(db, query),
  };
}
