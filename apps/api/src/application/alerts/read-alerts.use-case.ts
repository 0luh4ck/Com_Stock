import type { Alert, AlertListQuery } from '@stock/shared';
import type { Page } from '../../domain/shared/entity-store.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';

export function createListAlerts(unitOfWork: UnitOfWork) {
  return (query: AlertListQuery): Promise<Page<Alert>> =>
    unitOfWork.run((context) => context.alerts.list(query));
}
