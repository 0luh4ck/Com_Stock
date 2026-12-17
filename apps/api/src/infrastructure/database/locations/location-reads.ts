import type { LocationListQuery } from '@stock/shared';
import type { DatabaseClient } from '../database-client.js';
import { listLocations } from './location-list.query.js';
import { LOCATION_SELECT } from './location-select.js';

export function createLocationReads(db: DatabaseClient) {
  return {
    findById: (id: string) =>
      db.location.findFirst({ where: { id, deletedAt: null }, select: LOCATION_SELECT }),
    list: (query: LocationListQuery) => listLocations(db, query),
    hasActiveChildren: async (id: string) =>
      (await db.location.count({ where: { parentId: id, deletedAt: null } })) > 0,
    hasStock: async (id: string) =>
      (await db.stockLevel.count({ where: { locationId: id, quantity: { gt: 0 } } })) > 0,
  };
}
