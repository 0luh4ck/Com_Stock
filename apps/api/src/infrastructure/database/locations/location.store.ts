import type { CreateLocation, UpdateLocation } from '@stock/shared';
import type { LocationStore } from '../../../domain/locations/location-ports.js';
import { withConflictMapping } from '../conflict.js';
import type { DatabaseClient } from '../database-client.js';
import { createLocationReads } from './location-reads.js';
import { LOCATION_SELECT } from './location-select.js';

export function createLocationStore(db: DatabaseClient): LocationStore {
  return {
    ...createLocationReads(db),
    create: (data: CreateLocation) =>
      withConflictMapping(
        () => db.location.create({ data, select: LOCATION_SELECT }),
        'Code d’emplacement déjà utilisé dans cet entrepôt',
      ),
    update: (id: string, patch: UpdateLocation) =>
      db.location.update({ where: { id }, data: patch, select: LOCATION_SELECT }),
    archive: async (id: string, at: Date) => {
      await db.location.update({ where: { id }, data: { deletedAt: at } });
    },
  };
}
