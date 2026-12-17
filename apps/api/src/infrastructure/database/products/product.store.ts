import type { ProductStore } from '../../../domain/catalog/catalog-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { createProductBulkReads } from './product-bulk-reads.js';
import { createProductReads } from './product-reads.js';
import { createProductRelations } from './product-relations.js';
import { createProductStructureWrites } from './product-structure-writes.js';
import { createProductWrites } from './product-writes.js';

export function createProductStore(db: DatabaseClient): ProductStore {
  return {
    ...createProductReads(db),
    ...createProductBulkReads(db),
    ...createProductRelations(db),
    ...createProductStructureWrites(db),
    ...createProductWrites(db),
  };
}
