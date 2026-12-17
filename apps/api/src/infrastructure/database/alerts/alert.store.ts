import type { AlertStore } from '../../../domain/alerts/alert-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { createAlertReads } from './alert-reads.js';
import { ALERT_SELECT, toAlert } from './alert-select.js';

export function createAlertStore(db: DatabaseClient): AlertStore {
  return {
    ...createAlertReads(db),
    open: async (alert) => {
      const { productId, locationId, threshold, quantity, openedAt } = alert;
      const data = { productId, locationId, threshold, quantityAtOpen: quantity, openedAt };
      return toAlert(await db.stockAlert.create({ data, select: ALERT_SELECT }));
    },
    resolve: async (id, resolvedAt) => {
      const data = { status: 'RESOLVED' as const, resolvedAt };
      return toAlert(await db.stockAlert.update({ where: { id }, data, select: ALERT_SELECT }));
    },
  };
}
