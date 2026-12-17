import { createListAlerts } from '../../application/alerts/read-alerts.use-case.js';
import { createGetDashboard } from '../../application/dashboard/get-dashboard.use-case.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';

export interface AlertServices {
  readonly listAlerts: ReturnType<typeof createListAlerts>;
  readonly getDashboard: ReturnType<typeof createGetDashboard>;
}

export function createAlertServices(unitOfWork: UnitOfWork): AlertServices {
  return {
    listAlerts: createListAlerts(unitOfWork),
    getDashboard: createGetDashboard(unitOfWork),
  };
}
