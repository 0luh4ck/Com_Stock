import type { Location, LocationListQuery } from '@stock/shared';
import type { Page } from '../../../domain/shared/entity-store.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { DatabaseClient } from '../database-client.js';
import { pageArguments } from '../paging.js';
import { LOCATION_SELECT } from './location-select.js';

function searchFilter(search: string | undefined): Prisma.LocationWhereInput {
  if (!search) return {};
  const contains = { contains: search, mode: 'insensitive' as const };
  return { OR: [{ code: contains }, { name: contains }] };
}

function locationWhere(query: LocationListQuery): Prisma.LocationWhereInput {
  return {
    deletedAt: null,
    ...(query.warehouseId ? { warehouseId: query.warehouseId } : {}),
    ...(query.parentId ? { parentId: query.parentId } : {}),
    ...(query.type ? { type: query.type } : {}),
    ...searchFilter(query.q),
  };
}

export async function listLocations(
  db: DatabaseClient,
  query: LocationListQuery,
): Promise<Page<Location>> {
  const where = locationWhere(query);
  const [items, total] = await Promise.all([
    db.location.findMany({
      where,
      select: LOCATION_SELECT,
      orderBy: [{ code: 'asc' }, { id: 'asc' }],
      ...pageArguments(query),
    }),
    db.location.count({ where }),
  ]);
  return { items, total };
}
