import type { Movement, MovementListQuery } from '@stock/shared';
import type { Page } from '../../../../domain/shared/entity-store.js';
import type { DatabaseClient } from '../../database-client.js';
import { pageArguments } from '../../paging.js';
import { MOVEMENT_SELECT, toMovement } from './movement-select.js';

function filtersOf(query: MovementListQuery) {
  return {
    ...(query.productId ? { productId: query.productId } : {}),
    ...(query.locationId ? { locationId: query.locationId } : {}),
    ...(query.type ? { type: query.type } : {}),
    ...(query.from || query.to
      ? {
          occurredAt: {
            ...(query.from ? { gte: new Date(query.from) } : {}),
            ...(query.to ? { lte: new Date(query.to) } : {}),
          },
        }
      : {}),
  };
}

export async function listMovements(
  db: DatabaseClient,
  query: MovementListQuery,
): Promise<Page<Movement>> {
  const where = filtersOf(query);
  const [rows, total] = await Promise.all([
    db.stockMovement.findMany({
      where,
      select: MOVEMENT_SELECT,
      orderBy: [{ occurredAt: 'desc' }, { id: 'desc' }],
      ...pageArguments(query),
    }),
    db.stockMovement.count({ where }),
  ]);
  return { items: rows.map(toMovement), total };
}
