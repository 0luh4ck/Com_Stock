import type { AlertEvent } from '@stock/shared';
import { decideAlert } from '../../domain/alerts/alert-rules.js';
import type { TransactionContext } from '../../domain/shared/unit-of-work.js';
import type { LevelKey } from '../../domain/stock/stock-ports.js';

async function evaluateLevel(context: TransactionContext, key: LevelKey, at: Date): Promise<void> {
  const quantity = await context.stockLevels.quantityOf(key);
  const threshold = await context.alerts.thresholdOf(key);
  const open = await context.alerts.findOpen(key);
  const decision = decideAlert(quantity, threshold, open !== null);
  if (decision === 'OPEN') {
    const alert = await context.alerts.open({
      ...key,
      threshold: threshold.toString(),
      quantity: quantity.toString(),
      openedAt: at,
    });
    context.events.publish({ type: 'ALERT_OPENED', alert } satisfies AlertEvent);
  }
  if (decision === 'RESOLVE' && open) {
    const alert = await context.alerts.resolve(open.id, at);
    context.events.publish({ type: 'ALERT_RESOLVED', alert } satisfies AlertEvent);
  }
}

export async function evaluateAlerts(
  context: TransactionContext,
  keys: readonly LevelKey[],
  at: Date,
): Promise<void> {
  const unique = new Map(
    keys.map(({ productId, locationId }) => [
      `${productId}:${locationId}`,
      { productId, locationId },
    ]),
  );
  const ordered = [...unique.entries()].sort(([a], [b]) => a.localeCompare(b));
  for (const [, key] of ordered) await evaluateLevel(context, key, at);
}
