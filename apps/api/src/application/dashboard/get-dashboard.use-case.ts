import type { Dashboard } from '@stock/shared';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';

export function createGetDashboard(unitOfWork: UnitOfWork) {
  return async (includeValue: boolean): Promise<Dashboard> => {
    const figures = await unitOfWork.run((context) => context.dashboard.figures());
    const { openAlertCount, outOfStockCount } = figures;
    return {
      stockValue: includeValue ? figures.stockValue : null,
      openAlertCount,
      outOfStockCount,
    };
  };
}
