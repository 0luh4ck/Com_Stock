import { pumpIssue, pumpReceive } from '../../domain/valuation/pump.js';
import type { ValuationStrategy } from './valuation-strategy.js';

export const pumpStrategy: ValuationStrategy = {
  receive: async (context, receipt) => {
    const state = await context.valuations.find(receipt.productId);
    const next = pumpReceive(state, receipt.quantity, receipt.unitCost);
    await context.valuations.save(receipt.productId, next);
  },
  issue: async (context, productId, quantity) => {
    const result = pumpIssue(await context.valuations.find(productId), quantity);
    await context.valuations.save(productId, result.state);
    return result.value;
  },
  peek: async (context, productId, quantity) =>
    pumpIssue(await context.valuations.find(productId), quantity).value,
};
