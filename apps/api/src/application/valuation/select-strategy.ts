import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import { fifoStrategy } from './fifo-strategy.js';
import { pumpStrategy } from './pump-strategy.js';
import type { ValuationStrategy } from './valuation-strategy.js';

export async function selectStrategy(context: TransactionContext): Promise<ValuationStrategy> {
  const setting = await context.settings.find('valuation.method');
  return setting?.value === 'FIFO' ? fifoStrategy : pumpStrategy;
}
