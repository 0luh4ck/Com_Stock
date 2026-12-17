import type { Period, PeriodListQuery } from '@stock/shared';
import type { Page } from '../../../../domain/shared/entity-store.js';
import type { PeriodStore } from '../../../../domain/stock/stock-ports.js';
import type { DatabaseClient } from '../../database-client.js';
import { pageArguments } from '../../paging.js';
import { PERIOD_SELECT, toPeriod } from './period-select.js';

const NEWEST_FIRST = [{ year: 'desc' }, { month: 'desc' }] as const;

type PeriodReads = Pick<PeriodStore, 'isClosed' | 'last' | 'list'>;

async function listPeriods(db: DatabaseClient, query: PeriodListQuery): Promise<Page<Period>> {
  const where = query.year === undefined ? {} : { year: query.year };
  const [rows, total] = await Promise.all([
    db.period.findMany({
      where,
      select: PERIOD_SELECT,
      orderBy: [...NEWEST_FIRST],
      ...pageArguments(query),
    }),
    db.period.count({ where }),
  ]);
  return { items: rows.map(toPeriod), total };
}

export function createPeriodReads(db: DatabaseClient): PeriodReads {
  return {
    isClosed: async (year, month) => {
      const where = { year_month: { year, month } };
      return (await db.period.findUnique({ where, select: { status: true } }))?.status === 'CLOSED';
    },
    last: async () => {
      const where = { status: 'CLOSED' } as const;
      const select = { year: true, month: true };
      return (await db.period.findFirst({ where, orderBy: [...NEWEST_FIRST], select })) ?? null;
    },
    list: (query) => listPeriods(db, query),
  };
}
