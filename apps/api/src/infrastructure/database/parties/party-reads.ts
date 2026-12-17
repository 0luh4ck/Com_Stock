import type { PartyListQuery } from '@stock/shared';
import type { DatabaseClient } from '../database-client.js';
import { listParties } from './party-list.query.js';
import { PARTY_SELECT } from './party-select.js';

export function createPartyReads(db: DatabaseClient) {
  return {
    findById: (id: string) =>
      db.party.findFirst({ where: { id, deletedAt: null }, select: PARTY_SELECT }),
    list: (query: PartyListQuery) => listParties(db, query),
  };
}
