import type { CreateUnit, UpdateUnit } from '@stock/shared';
import type { DatabaseClient } from '../database-client.js';
import { withConflictMapping } from '../conflict.js';
import { UNIT_SELECT } from './unit-select.js';

export function createUnitWrites(db: DatabaseClient) {
  return {
    create: (data: CreateUnit) =>
      withConflictMapping(
        () => db.unit.create({ data, select: UNIT_SELECT }),
        'Code d’unité déjà utilisé',
      ),
    update: (id: string, patch: UpdateUnit) =>
      db.unit.update({ where: { id }, data: patch, select: UNIT_SELECT }),
    archive: async (id: string, at: Date) => {
      await db.unit.update({ where: { id }, data: { deletedAt: at } });
    },
  };
}
