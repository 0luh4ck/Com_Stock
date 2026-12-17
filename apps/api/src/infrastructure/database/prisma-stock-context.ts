import type { DatabaseClient } from './database-client.js';
import { createInventoryLineStore } from './inventory/inventory-line.store.js';
import { createInventoryStore } from './inventory/inventory.store.js';
import { createDashboardStore } from './dashboard/dashboard.store.js';
import { createProductImportStore } from './imports/product-import.store.js';
import { createDocumentStore } from './documents/document.store.js';
import { createAlertStore } from './alerts/alert.store.js';
import { createPurchaseOrderStore } from './purchasing/purchase-order.store.js';
import { createStockLevelStore } from './stock/levels/stock-level.store.js';
import { createMovementStore } from './stock/movements/movement.store.js';
import { createPeriodStore } from './stock/periods/period.store.js';
import { createValuationStore } from './stock/valuation/valuation.store.js';

export function createStockContext(db: DatabaseClient) {
  return {
    stockLevels: createStockLevelStore(db),
    movements: createMovementStore(db),
    periods: createPeriodStore(db),
    valuations: createValuationStore(db),
    inventories: createInventoryStore(db),
    inventoryLines: createInventoryLineStore(db),
    purchaseOrders: createPurchaseOrderStore(db),
    alerts: createAlertStore(db),
    documents: createDocumentStore(db),
    dashboard: createDashboardStore(db),
    productImports: createProductImportStore(db),
  };
}
