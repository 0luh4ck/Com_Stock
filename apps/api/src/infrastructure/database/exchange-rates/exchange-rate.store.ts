import type { ExchangeRateStore, NewExchangeRate } from '../../../domain/money/money-ports.js';
import { withConflictMapping } from '../conflict.js';
import type { DatabaseClient } from '../database-client.js';
import { findEffectiveRate, listRates } from './exchange-rate-reads.js';
import { RATE_SELECT, toRate } from './exchange-rate-select.js';

export function createExchangeRateStore(db: DatabaseClient): ExchangeRateStore {
  return {
    list: (query) => listRates(db, query),
    findEffective: (currencyCode, at) => findEffectiveRate(db, currencyCode, at),
    create: async (data: NewExchangeRate) =>
      toRate(
        await withConflictMapping(
          () =>
            db.exchangeRate.create({
              data: { ...data, effectiveFrom: new Date(data.effectiveFrom) },
              select: RATE_SELECT,
            }),
          'Un taux existe déjà pour cette date d’effet',
        ),
      ),
  };
}
