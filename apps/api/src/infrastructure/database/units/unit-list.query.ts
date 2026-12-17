import type { Unit, UnitListQuery } from '@stock/shared';
import type { Page } from '../../../domain/shared/entity-store.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { DatabaseClient } from '../database-client.js';
import { pageArguments } from '../paging.js';
import { UNIT_SELECT } from './unit-select.js';

function unitWhere(query: UnitListQuery): Prisma.UnitWhereInput {
  const search = query.q;
  const match = search
    ? {
        OR: [
          { code: { contains: search, mode: 'insensitive' as const } },
          { name: { contains: search, mode: 'insensitive' as const } },
        ],
      }
    : {};
  return { deletedAt: null, ...match };
}

export async function listUnits(db: DatabaseClient, query: UnitListQuery): Promise<Page<Unit>> {
  const where = unitWhere(query);
  const [items, total] = await Promise.all([
    db.unit.findMany({
      where,
      select: UNIT_SELECT,
      orderBy: [{ code: 'asc' }, { id: 'asc' }],
      ...pageArguments(query),
    }),
    db.unit.count({ where }),
  ]);
  return { items, total };
}
