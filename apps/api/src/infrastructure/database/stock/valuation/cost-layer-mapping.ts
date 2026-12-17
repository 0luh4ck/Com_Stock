import { ExactDecimal } from '../../../../domain/shared/decimal.js';
import type { NewCostLayer } from '../../../../domain/stock/stock-ports.js';
import type { CostLayerState } from '../../../../domain/valuation/valuation-types.js';

export interface LayerRow {
  readonly id: string;
  readonly remainingQuantity: { toString(): string };
  readonly unitCost: { toString(): string };
}

export function toLayerState(row: LayerRow): CostLayerState {
  return {
    id: row.id,
    remaining: new ExactDecimal(row.remainingQuantity.toString()),
    unitCost: new ExactDecimal(row.unitCost.toString()),
  };
}

export function toLayerData(layer: NewCostLayer) {
  const { productId, movementId, unitCost, receivedAt } = layer;
  const quantity = layer.quantity;
  return {
    productId,
    movementId,
    unitCost,
    receivedAt,
    initialQuantity: quantity,
    remainingQuantity: quantity,
  };
}
