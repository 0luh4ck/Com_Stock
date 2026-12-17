import type { AlertStore } from '../../../domain/alerts/alert-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { pageArguments } from '../paging.js';
import { readThreshold } from './alert-threshold.query.js';
import { ALERT_SELECT, toAlert } from './alert-select.js';

type AlertReads = Pick<AlertStore, 'thresholdOf' | 'findOpen' | 'list'>;

async function listAlerts(db: DatabaseClient, query: Parameters<AlertStore['list']>[0]) {
  const where = {
    ...(query.status ? { status: query.status } : {}),
    ...(query.productId ? { productId: query.productId } : {}),
  };
  const [rows, total] = await Promise.all([
    db.stockAlert.findMany({
      where,
      select: ALERT_SELECT,
      orderBy: [{ openedAt: 'desc' }, { id: 'desc' }],
      ...pageArguments(query),
    }),
    db.stockAlert.count({ where }),
  ]);
  return { items: rows.map(toAlert), total };
}

export function createAlertReads(db: DatabaseClient): AlertReads {
  return {
    thresholdOf: (key) => readThreshold(db, key),
    list: (query) => listAlerts(db, query),
    findOpen: async (key) => {
      const where = { ...key, status: 'OPEN' as const };
      const row = await db.stockAlert.findFirst({ where, select: ALERT_SELECT });
      return row ? toAlert(row) : null;
    },
  };
}
