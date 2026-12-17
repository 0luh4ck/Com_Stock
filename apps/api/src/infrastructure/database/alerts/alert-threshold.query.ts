import { ExactDecimal, type Decimal } from '../../../domain/shared/decimal.js';
import type { LevelKey } from '../../../domain/stock/stock-ports.js';
import type { DatabaseClient } from '../database-client.js';

export async function readThreshold(db: DatabaseClient, key: LevelKey): Promise<Decimal> {
  const level = await db.stockLevel.findUnique({
    where: { productId_locationId: key },
    select: { minThreshold: true, product: { select: { minStock: true } } },
  });
  const value = level?.minThreshold ?? level?.product.minStock ?? 0;
  return new ExactDecimal(value.toString());
}
