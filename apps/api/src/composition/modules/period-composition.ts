import {
  createClosePeriod,
  createCloseYear,
} from '../../application/periods/close-period.use-case.js';
import { createListPeriods } from '../../application/periods/list-periods.use-case.js';
import type { EntityDeps } from '../../application/shared/entity-deps.js';

export interface PeriodServices {
  readonly listPeriods: ReturnType<typeof createListPeriods>;
  readonly closePeriod: ReturnType<typeof createClosePeriod>;
  readonly closeYear: ReturnType<typeof createCloseYear>;
}

export function createPeriodServices(deps: EntityDeps): PeriodServices {
  return {
    listPeriods: createListPeriods(deps.unitOfWork),
    closePeriod: createClosePeriod(deps),
    closeYear: createCloseYear(deps),
  };
}
