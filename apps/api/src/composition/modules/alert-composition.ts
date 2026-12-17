import { createListAlerts } from '../../application/alerts/read-alerts.use-case.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';

export interface AlertServices {
  readonly listAlerts: ReturnType<typeof createListAlerts>;
}

export function createAlertServices(unitOfWork: UnitOfWork): AlertServices {
  return { listAlerts: createListAlerts(unitOfWork) };
}
