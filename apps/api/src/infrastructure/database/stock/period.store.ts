import type { PeriodStore } from '../../../domain/stock/stock-ports.js';
import type { DatabaseClient } from '../database-client.js';

export function createPeriodStore(db: DatabaseClient): PeriodStore {
  return {
    isClosed: async (year, month) => {
      const period = await db.period.findUnique({
        where: { year_month: { year, month } },
        select: { status: true },
      });
      return period?.status === 'CLOSED';
    },
  };
}
