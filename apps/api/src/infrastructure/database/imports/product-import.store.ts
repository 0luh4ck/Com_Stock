import type { CreateProduct } from '@stock/shared';
import type { ProductImportStore } from '../../../domain/imports/import-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { insertChunk } from './product-insert.js';
import { chunksOf, findExistingSkus } from './sku-lookup.js';

export function createProductImportStore(db: DatabaseClient): ProductImportStore {
  return {
    unitIdsByCode: async () => {
      const units = await db.unit.findMany({ where: { deletedAt: null } });
      return new Map(units.map((unit) => [unit.code.toUpperCase(), unit.id]));
    },
    existingSkus: (skus) => findExistingSkus(db, skus),
    insertProducts: async (products: readonly CreateProduct[]) => {
      for (const chunk of chunksOf(products)) await insertChunk(db, chunk);
    },
  };
}
