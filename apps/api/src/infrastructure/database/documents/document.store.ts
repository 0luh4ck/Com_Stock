import type { DocumentStore } from '../../../domain/documents/document-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { createDocumentReads } from './document-reads.js';
import { readLocationLabel, readProductLabel } from './label-and-valuation.queries.js';

export function createDocumentStore(db: DatabaseClient): DocumentStore {
  return {
    ...createDocumentReads(db),
    productLabel: (id) => readProductLabel(db, id),
    locationLabel: (id) => readLocationLabel(db, id),
  };
}
