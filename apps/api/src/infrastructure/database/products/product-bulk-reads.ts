import type { ProductListQuery } from '@stock/shared';
import type { DatabaseClient } from '../database-client.js';
import { listProducts } from './product-list.query.js';
import { PRODUCT_SELECT, toProduct } from './product-select.js';

export function createProductBulkReads(db: DatabaseClient) {
  return {
    findManyByIds: async (ids: readonly string[]) => {
      const rows = await db.product.findMany({
        where: { id: { in: [...ids] }, deletedAt: null },
        select: PRODUCT_SELECT,
      });
      return rows.map(toProduct);
    },
    list: (query: ProductListQuery) => listProducts(db, query),
  };
}
