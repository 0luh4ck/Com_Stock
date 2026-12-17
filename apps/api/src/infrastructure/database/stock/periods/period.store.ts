import type { PeriodStore } from '../../../../domain/stock/stock-ports.js';
import type { DatabaseClient } from '../../database-client.js';
import { createPeriodReads } from './period-reads.js';
import { PERIOD_SELECT, toPeriod } from './period-select.js';

const PERIODS_LOCK_KEY = 'stock.periods';

export function createPeriodStore(db: DatabaseClient): PeriodStore {
  return {
    ...createPeriodReads(db),
    lockShared: async () => {
      await db.$executeRaw`SELECT pg_advisory_xact_lock_shared(hashtext(${PERIODS_LOCK_KEY}))`;
    },
    lockExclusive: async () => {
      await db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${PERIODS_LOCK_KEY}))`;
    },
    close: async (key, userId, at) => {
      const data = { ...key, status: 'CLOSED', closedAt: at, closedById: userId } as const;
      return toPeriod(await db.period.create({ data, select: PERIOD_SELECT }));
    },
  };
}
