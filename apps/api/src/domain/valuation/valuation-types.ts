import type { Decimal } from '../shared/decimal.js';

export interface ValuationState {
  readonly quantity: Decimal;
  readonly value: Decimal;
}

export interface CostLayerState {
  readonly id: string;
  readonly remaining: Decimal;
  readonly unitCost: Decimal;
}

export interface LayerConsumption {
  readonly layerId: string;
  readonly remaining: Decimal;
}

export interface IssueResult {
  readonly state: ValuationState;
  readonly value: Decimal;
}
