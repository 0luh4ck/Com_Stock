import type { ValuationStore } from '../../../../domain/stock/stock-ports.js';
import type { DatabaseClient } from '../../database-client.js';
import { toLayerData, toLayerState } from './cost-layer-mapping.js';

type LayerStore = Pick<ValuationStore, 'addLayer' | 'openLayers' | 'setLayerRemaining'>;

export function createCostLayerStore(db: DatabaseClient): LayerStore {
  return {
    addLayer: async (layer) => {
      await db.costLayer.create({ data: toLayerData(layer) });
    },
    openLayers: async (productId) => {
      const where = { productId, remainingQuantity: { gt: 0 } };
      const orderBy = [{ receivedAt: 'asc' }, { id: 'asc' }] as const;
      const rows = await db.costLayer.findMany({ where, orderBy: [...orderBy] });
      return rows.map(toLayerState);
    },
    setLayerRemaining: async (layerId, remaining) => {
      const data = { remainingQuantity: remaining.toString() };
      await db.costLayer.update({ where: { id: layerId }, data });
    },
  };
}
