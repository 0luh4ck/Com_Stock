import type { Movement, MovementListQuery, StockLevel, StockLevelListQuery } from '@stock/shared';
import type { Page } from '../../../domain/shared/entity-store.js';
import type { UnitOfWork } from '../../../domain/shared/unit-of-work.js';

export function createListMovements(unitOfWork: UnitOfWork) {
  return (query: MovementListQuery): Promise<Page<Movement>> =>
    unitOfWork.run((context) => context.movements.list(query));
}

export function createListStockLevels(unitOfWork: UnitOfWork) {
  return (query: StockLevelListQuery): Promise<Page<StockLevel>> =>
    unitOfWork.run((context) => context.stockLevels.list(query));
}
