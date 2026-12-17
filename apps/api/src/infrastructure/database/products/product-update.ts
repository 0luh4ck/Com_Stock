import type { UpdateProduct } from '@stock/shared';
import type { Prisma } from '../../generated/prisma/client.js';
import { withConflictMapping } from '../conflict.js';
import type { DatabaseClient } from '../database-client.js';
import { PRODUCT_SELECT, toProduct } from './product-select.js';

export function toProductUpdate(patch: UpdateProduct): Prisma.ProductUpdateInput {
  return {
    ...(patch.name === undefined ? {} : { name: patch.name }),
    ...(patch.barcode === undefined ? {} : { barcode: patch.barcode }),
    ...(patch.minStock === undefined ? {} : { minStock: patch.minStock }),
    ...(patch.vatRate === undefined ? {} : { vatRate: patch.vatRate }),
  };
}

export async function updateProduct(db: DatabaseClient, id: string, patch: UpdateProduct) {
  const update = () =>
    db.product.update({ where: { id }, data: toProductUpdate(patch), select: PRODUCT_SELECT });
  return toProduct(await withConflictMapping(update, 'Code-barres déjà utilisé'));
}
