import { ExactDecimal } from '../../../../domain/shared/decimal.js';
import type { ValuationStore } from '../../../../domain/stock/stock-ports.js';
import type { DatabaseClient } from '../../database-client.js';
import { createCostLayerStore } from './cost-layer.store.js';
import { lockValuations } from './valuation-lock.js';

export function createValuationStore(db: DatabaseClient): ValuationStore {
  return {
    ...createCostLayerStore(db),
    lock: (productIds) => lockValuations(db, productIds),
    find: async (productId) => {
      const row = await db.productValuation.findUniqueOrThrow({ where: { productId } });
      const quantity = new ExactDecimal(row.totalQuantity.toString());
      return { quantity, value: new ExactDecimal(row.totalValue.toString()) };
    },
    save: async (productId, state) => {
      const data = { totalQuantity: state.quantity.toString(), totalValue: state.value.toString() };
      await db.productValuation.update({ where: { productId }, data });
    },
  };
}
