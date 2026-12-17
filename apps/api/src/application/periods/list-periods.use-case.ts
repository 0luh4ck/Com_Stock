import type { Period, PeriodListQuery } from '@stock/shared';
import type { Page } from '../../domain/shared/entity-store.js';
import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';

export function createListPeriods(unitOfWork: UnitOfWork) {
  return (query: PeriodListQuery): Promise<Page<Period>> =>
    unitOfWork.run((context) => context.periods.list(query));
}
