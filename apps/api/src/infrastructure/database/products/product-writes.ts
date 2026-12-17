import type { CreateProduct, UpdateProduct } from '@stock/shared';
import { withConflictMapping } from '../conflict.js';
import type { DatabaseClient } from '../database-client.js';
import { PRODUCT_SELECT, toProduct } from './product-select.js';
import { updateProduct } from './product-update.js';

export function createProductWrites(db: DatabaseClient) {
  return {
    create: async (data: CreateProduct) =>
      toProduct(
        await withConflictMapping(
          () => db.product.create({ data, select: PRODUCT_SELECT }),
          'SKU ou code-barres déjà utilisé',
        ),
      ),
    update: (id: string, patch: UpdateProduct) => updateProduct(db, id, patch),
    archive: async (id: string, at: Date) => {
      await db.product.update({ where: { id }, data: { deletedAt: at } });
    },
  };
}
