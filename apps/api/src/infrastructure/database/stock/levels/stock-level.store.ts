import { ExactDecimal } from '../../../../domain/shared/decimal.js';
import type { StockLevelStore } from '../../../../domain/stock/stock-ports.js';
import type { DatabaseClient } from '../../database-client.js';
import { lockLevels } from './stock-level-lock.js';
import { listStockLevels } from './stock-level-list.query.js';

export function createStockLevelStore(db: DatabaseClient): StockLevelStore {
  return {
    lock: (keys) => lockLevels(db, keys),
    list: (query) => listStockLevels(db, query),
    quantityOf: async (key) => {
      const where = { productId_locationId: key };
      const level = await db.stockLevel.findUniqueOrThrow({ where, select: { quantity: true } });
      return new ExactDecimal(level.quantity.toString());
    },
    setQuantity: async (key, quantity) => {
      const where = { productId_locationId: key };
      await db.stockLevel.update({ where, data: { quantity: quantity.toString() } });
    },
  };
}
