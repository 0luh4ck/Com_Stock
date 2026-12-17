import type { EntityDeps } from '../application/shared/entity-deps.js';
import { createCatalogServices } from './catalog-composition.js';
import { createInventoryServices } from './inventory-composition.js';
import { createMoneyServices } from './money-composition.js';
import { createPeriodServices } from './period-composition.js';
import { createPurchasingServices } from './purchasing-composition.js';
import { createStockServices } from './stock-composition.js';

export function createDomainServices(deps: EntityDeps) {
  return {
    ...createCatalogServices(deps),
    ...createMoneyServices(deps),
    ...createStockServices(deps),
    ...createPeriodServices(deps),
    ...createInventoryServices(deps),
    ...createPurchasingServices(deps),
  };
}
