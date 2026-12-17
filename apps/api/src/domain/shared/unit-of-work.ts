import type { AlertStore } from '../alerts/alert-ports.js';
import type { DashboardStore } from '../dashboard/dashboard-ports.js';
import type { DocumentStore } from '../documents/document-ports.js';
import type { AuditRepository } from '../audit/audit-ports.js';
import type { RefreshTokenRepository } from '../auth/auth-ports.js';
import type { PartyStore, ProductStore, UnitStore } from '../catalog/catalog-ports.js';
import type { ProductImportStore } from '../imports/import-ports.js';
import type { InventoryLineStore, InventoryStore } from '../inventory/inventory-ports.js';
import type { PurchaseOrderStore } from '../purchasing/purchasing-ports.js';
import type { LocationStore, WarehouseStore } from '../locations/location-ports.js';
import type { CurrencyStore, ExchangeRateStore, SettingStore } from '../money/money-ports.js';
import type {
  MovementStore,
  PeriodStore,
  StockLevelStore,
  ValuationStore,
} from '../stock/stock-ports.js';
import type { UserRepository } from '../users/user-ports.js';
import type { EventPublisher } from './event-publisher.js';

export interface TransactionContext {
  readonly users: UserRepository;
  readonly refreshTokens: RefreshTokenRepository;
  readonly audit: AuditRepository;
  readonly units: UnitStore;
  readonly products: ProductStore;
  readonly parties: PartyStore;
  readonly warehouses: WarehouseStore;
  readonly locations: LocationStore;
  readonly currencies: CurrencyStore;
  readonly exchangeRates: ExchangeRateStore;
  readonly settings: SettingStore;
  readonly stockLevels: StockLevelStore;
  readonly movements: MovementStore;
  readonly periods: PeriodStore;
  readonly valuations: ValuationStore;
  readonly inventories: InventoryStore;
  readonly inventoryLines: InventoryLineStore;
  readonly purchaseOrders: PurchaseOrderStore;
  readonly alerts: AlertStore;
  readonly documents: DocumentStore;
  readonly dashboard: DashboardStore;
  readonly productImports: ProductImportStore;
  readonly events: EventPublisher;
}

export interface UnitOfWork {
  run<Result>(work: (context: TransactionContext) => Promise<Result>): Promise<Result>;
}
