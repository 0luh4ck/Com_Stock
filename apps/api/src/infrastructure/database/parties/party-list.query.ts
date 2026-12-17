import type { Party, PartyListQuery } from '@stock/shared';
import type { Page } from '../../../domain/shared/entity-store.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { DatabaseClient } from '../database-client.js';
import { pageArguments } from '../paging.js';
import { PARTY_SELECT } from './party-select.js';

function partyWhere(query: PartyListQuery): Prisma.PartyWhereInput {
  const search = query.q;
  const match = search
    ? {
        OR: [
          { code: { contains: search, mode: 'insensitive' as const } },
          { name: { contains: search, mode: 'insensitive' as const } },
        ],
      }
    : {};
  return { deletedAt: null, ...(query.type ? { type: query.type } : {}), ...match };
}

export async function listParties(db: DatabaseClient, query: PartyListQuery): Promise<Page<Party>> {
  const where = partyWhere(query);
  const [items, total] = await Promise.all([
    db.party.findMany({
      where,
      select: PARTY_SELECT,
      orderBy: [{ code: 'asc' }, { id: 'asc' }],
      ...pageArguments(query),
    }),
    db.party.count({ where }),
  ]);
  return { items, total };
}
