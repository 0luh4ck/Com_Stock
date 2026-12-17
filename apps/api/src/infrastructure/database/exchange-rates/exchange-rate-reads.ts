import type { ExchangeRate, ExchangeRateListQuery } from '@stock/shared';
import type { Page } from '../../../domain/shared/entity-store.js';
import type { DatabaseClient } from '../database-client.js';
import { pageArguments } from '../paging.js';
import { RATE_SELECT, toRate } from './exchange-rate-select.js';

export async function listRates(
  db: DatabaseClient,
  query: ExchangeRateListQuery,
): Promise<Page<ExchangeRate>> {
  const where = query.currencyCode ? { currencyCode: query.currencyCode } : {};
  const [rows, total] = await Promise.all([
    db.exchangeRate.findMany({
      where,
      select: RATE_SELECT,
      orderBy: [{ effectiveFrom: 'desc' }, { id: 'desc' }],
      ...pageArguments(query),
    }),
    db.exchangeRate.count({ where }),
  ]);
  return { items: rows.map(toRate), total };
}

export async function findEffectiveRate(
  db: DatabaseClient,
  currencyCode: string,
  at: Date,
): Promise<ExchangeRate | null> {
  const row = await db.exchangeRate.findFirst({
    where: { currencyCode, effectiveFrom: { lte: at } },
    select: RATE_SELECT,
    orderBy: { effectiveFrom: 'desc' },
  });
  return row ? toRate(row) : null;
}
