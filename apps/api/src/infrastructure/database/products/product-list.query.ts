import type { Product, ProductListQuery } from '@stock/shared';
import type { Page } from '../../../domain/shared/entity-store.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { DatabaseClient } from '../database-client.js';
import { pageArguments } from '../paging.js';
import { PRODUCT_SELECT, toProduct } from './product-select.js';

function productWhere(query: ProductListQuery): Prisma.ProductWhereInput {
  const search = query.q;
  const match = search
    ? {
        OR: [
          { sku: { contains: search, mode: 'insensitive' as const } },
          { name: { contains: search, mode: 'insensitive' as const } },
          { barcode: { contains: search, mode: 'insensitive' as const } },
        ],
      }
    : {};
  const kit = query.isKit === undefined ? {} : { isKit: query.isKit === 'true' };
  return { deletedAt: null, ...match, ...kit };
}

function productOrder(query: ProductListQuery): Prisma.ProductOrderByWithRelationInput[] {
  const { order } = query;
  return query.sortBy === 'name'
    ? [{ name: order }, { id: order }]
    : [{ sku: order }, { id: order }];
}

export async function listProducts(
  db: DatabaseClient,
  query: ProductListQuery,
): Promise<Page<Product>> {
  const where = productWhere(query);
  const [rows, total] = await Promise.all([
    db.product.findMany({
      where,
      select: PRODUCT_SELECT,
      orderBy: productOrder(query),
      ...pageArguments(query),
    }),
    db.product.count({ where }),
  ]);
  return { items: rows.map(toProduct), total };
}
