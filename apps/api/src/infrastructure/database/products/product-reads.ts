import type { DatabaseClient } from '../database-client.js';
import {
  PRODUCT_DETAIL_SELECT,
  PRODUCT_SELECT,
  toProduct,
  toProductDetail,
} from './product-select.js';

export function createProductReads(db: DatabaseClient) {
  const where = (id: string) => ({ id, deletedAt: null });
  return {
    findById: async (id: string) => {
      const row = await db.product.findFirst({ where: where(id), select: PRODUCT_SELECT });
      return row ? toProduct(row) : null;
    },
    findDetail: async (id: string) => {
      const row = await db.product.findFirst({ where: where(id), select: PRODUCT_DETAIL_SELECT });
      return row ? toProductDetail(row) : null;
    },
  };
}
