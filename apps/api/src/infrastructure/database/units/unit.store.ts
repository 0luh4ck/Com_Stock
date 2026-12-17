import type { UnitStore } from '../../../domain/catalog/catalog-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { createUnitReads } from './unit-reads.js';
import { createUnitWrites } from './unit-writes.js';

export function createUnitStore(db: DatabaseClient): UnitStore {
  return { ...createUnitReads(db), ...createUnitWrites(db) };
}
