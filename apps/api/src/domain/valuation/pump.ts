import { ExactDecimal, toMoney, type Decimal } from '../shared/decimal.js';
import type { IssueResult, ValuationState } from './valuation-types.js';

export function pumpReceive(
  state: ValuationState,
  quantity: Decimal,
  unitCost: Decimal,
): ValuationState {
  return {
    quantity: state.quantity.plus(quantity),
    value: toMoney(state.value.plus(quantity.mul(unitCost))),
  };
}

export function pumpAverageCost(state: ValuationState): Decimal {
  return state.quantity.isZero() ? new ExactDecimal(0) : state.value.div(state.quantity);
}

export function pumpIssue(state: ValuationState, quantity: Decimal): IssueResult {
  const value = quantity.gte(state.quantity)
    ? state.value
    : toMoney(quantity.mul(pumpAverageCost(state)));
  return {
    state: { quantity: state.quantity.minus(quantity), value: state.value.minus(value) },
    value,
  };
}
