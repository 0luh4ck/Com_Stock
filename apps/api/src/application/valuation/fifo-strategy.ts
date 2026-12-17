import { UnprocessableError } from '../../domain/shared/errors.js';
import { fifoConsume } from '../../domain/valuation/fifo.js';
import { pumpReceive } from '../../domain/valuation/pump.js';
import type { ValuationStrategy } from './valuation-strategy.js';

export const fifoStrategy: ValuationStrategy = {
  receive: async (context, receipt) => {
    await context.valuations.addLayer({
      productId: receipt.productId,
      movementId: receipt.movementId,
      quantity: receipt.quantity.toString(),
      unitCost: receipt.unitCost.toString(),
      receivedAt: receipt.receivedAt,
    });
    const state = await context.valuations.find(receipt.productId);
    await context.valuations.save(
      receipt.productId,
      pumpReceive(state, receipt.quantity, receipt.unitCost),
    );
  },
  issue: async (context, productId, quantity) => {
    const consumption = fifoConsume(await context.valuations.openLayers(productId), quantity);
    if (!consumption.uncovered.isZero())
      throw new UnprocessableError('Couches de coût insuffisantes');
    for (const layer of consumption.consumed) {
      await context.valuations.setLayerRemaining(layer.layerId, layer.remaining);
    }
    const state = await context.valuations.find(productId);
    const next = {
      quantity: state.quantity.minus(quantity),
      value: state.value.minus(consumption.value),
    };
    await context.valuations.save(productId, next);
    return consumption.value;
  },
  peek: async (context, productId, quantity) =>
    fifoConsume(await context.valuations.openLayers(productId), quantity).value,
};
