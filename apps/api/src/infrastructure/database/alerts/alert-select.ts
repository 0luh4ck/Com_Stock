import type { Alert } from '@stock/shared';
import type { Prisma } from '../../generated/prisma/client.js';

export const ALERT_SELECT = {
  id: true,
  productId: true,
  locationId: true,
  status: true,
  threshold: true,
  quantityAtOpen: true,
  openedAt: true,
  resolvedAt: true,
} satisfies Prisma.StockAlertSelect;

type AlertRow = Prisma.StockAlertGetPayload<{ select: typeof ALERT_SELECT }>;

export function toAlert(row: AlertRow): Alert {
  return {
    ...row,
    threshold: row.threshold.toString(),
    quantityAtOpen: row.quantityAtOpen.toString(),
    openedAt: row.openedAt.toISOString(),
    resolvedAt: row.resolvedAt?.toISOString() ?? null,
  };
}
