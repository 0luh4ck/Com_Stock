import { toMoney, ExactDecimal, type Decimal } from '../shared/decimal.js';
import type { CostLayerState, LayerConsumption } from './valuation-types.js';

export interface FifoConsumption {
  readonly consumed: readonly LayerConsumption[];
  readonly value: Decimal;
  readonly uncovered: Decimal;
}

export function fifoConsume(layers: readonly CostLayerState[], quantity: Decimal): FifoConsumption {
  let left = quantity;
  let value = new ExactDecimal(0);
  const consumed: LayerConsumption[] = [];
  for (const layer of layers) {
    if (left.isZero()) break;
    const taken = smallerOf(left, layer.remaining);
    value = value.plus(taken.mul(layer.unitCost));
    consumed.push({ layerId: layer.id, remaining: layer.remaining.minus(taken) });
    left = left.minus(taken);
  }
  return { consumed, value: toMoney(value), uncovered: left };
}

function smallerOf(first: Decimal, second: Decimal): Decimal {
  return first.lte(second) ? first : second;
}
