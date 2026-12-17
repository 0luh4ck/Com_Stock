import type { CreateParty, UpdateParty } from '@stock/shared';
import type { PartyStore } from '../../../domain/catalog/catalog-ports.js';
import { withConflictMapping } from '../conflict.js';
import type { DatabaseClient } from '../database-client.js';
import { createPartyReads } from './party-reads.js';
import { PARTY_SELECT } from './party-select.js';
import { toPartyUpdate } from './party-update.js';

export function createPartyStore(db: DatabaseClient): PartyStore {
  return {
    ...createPartyReads(db),
    create: (data: CreateParty) =>
      withConflictMapping(
        () => db.party.create({ data, select: PARTY_SELECT }),
        'Code de tiers déjà utilisé',
      ),
    update: (id: string, patch: UpdateParty) =>
      db.party.update({ where: { id }, data: toPartyUpdate(patch), select: PARTY_SELECT }),
    archive: async (id: string, at: Date) => {
      await db.party.update({ where: { id }, data: { deletedAt: at } });
    },
  };
}
