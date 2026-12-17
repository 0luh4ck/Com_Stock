import type { StockLevel, StockLevelListQuery } from '@stock/shared';
import type { Page } from '../../../../domain/shared/entity-store.js';
import type { DatabaseClient } from '../../database-client.js';
import { pageArguments } from '../../paging.js';

type LevelRow = {
  readonly productId: string;
  readonly locationId: string;
  readonly quantity: { toString(): string };
  readonly minThreshold: { toString(): string } | null;
};

function toStockLevel(row: LevelRow): StockLevel {
  return {
    ...row,
    quantity: row.quantity.toString(),
    minThreshold: row.minThreshold?.toString() ?? null,
  };
}

export async function listStockLevels(
  db: DatabaseClient,
  query: StockLevelListQuery,
): Promise<Page<StockLevel>> {
  const where = {
    ...(query.productId ? { productId: query.productId } : {}),
    ...(query.locationId ? { locationId: query.locationId } : {}),
  };
  const [rows, total] = await Promise.all([
    db.stockLevel.findMany({
      where,
      select: { productId: true, locationId: true, quantity: true, minThreshold: true },
      orderBy: [{ productId: 'asc' }, { locationId: 'asc' }],
      ...pageArguments(query),
    }),
    db.stockLevel.count({ where }),
  ]);
  return { items: rows.map(toStockLevel), total };
}
