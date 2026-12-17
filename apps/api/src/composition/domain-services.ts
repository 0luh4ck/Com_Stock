import type { EntityDeps } from '../application/shared/entity-deps.js';
import { createAlertServices } from './modules/alert-composition.js';
import { createCatalogServices } from './modules/catalog-composition.js';
import { createDocumentServices } from './modules/document-composition.js';
import { createImportServices } from './modules/import-composition.js';
import { createInventoryServices } from './modules/inventory-composition.js';
import { createMoneyServices } from './modules/money-composition.js';
import { createPeriodServices } from './modules/period-composition.js';
import { createPurchasingServices } from './modules/purchasing-composition.js';
import { createStockServices } from './modules/stock-composition.js';

export function createDomainServices(deps: EntityDeps) {
  return {
    ...createCatalogServices(deps),
    ...createMoneyServices(deps),
    ...createStockServices(deps),
    ...createPeriodServices(deps),
    ...createInventoryServices(deps),
    ...createPurchasingServices(deps),
    ...createAlertServices(deps.unitOfWork),
    ...createDocumentServices(deps),
    ...createImportServices(deps),
  };
}
