import type { preHandlerAsyncHookHandler } from 'fastify';
import type { createListAuditLogsUseCase } from '../application/audit/list-audit-logs.use-case.js';
import type { createLoginUseCase } from '../application/auth/login.use-case.js';
import type { createLogoutUseCase } from '../application/auth/logout.use-case.js';
import type { createRefreshUseCase } from '../application/auth/refresh.use-case.js';
import type { AlertServices } from '../composition/modules/alert-composition.js';
import type { EventHub } from '../infrastructure/events/event-hub.js';
import type { CatalogServices } from '../composition/modules/catalog-composition.js';
import type { DocumentServices } from '../composition/modules/document-composition.js';
import type { ImportServices } from '../composition/modules/import-composition.js';
import type { InventoryServices } from '../composition/modules/inventory-composition.js';
import type { MoneyServices } from '../composition/modules/money-composition.js';
import type { PeriodServices } from '../composition/modules/period-composition.js';
import type { PurchasingServices } from '../composition/modules/purchasing-composition.js';
import type { StockServices } from '../composition/modules/stock-composition.js';
import type { createCreateUserUseCase } from '../application/users/create-user.use-case.js';
import type { createDeleteUserUseCase } from '../application/users/delete-user.use-case.js';
import type {
  createGetUserUseCase,
  createListUsersUseCase,
} from '../application/users/read-users.use-case.js';
import type { createUpdateUserUseCase } from '../application/users/update-user.use-case.js';

export interface RouteServices
  extends
    CatalogServices,
    MoneyServices,
    StockServices,
    PeriodServices,
    InventoryServices,
    PurchasingServices,
    AlertServices,
    DocumentServices,
    ImportServices {
  readonly authenticate: preHandlerAsyncHookHandler;
  readonly loginRateLimitPerMinute: number;
  readonly eventHub: EventHub;
  readonly heartbeatMilliseconds: number;
  readonly login: ReturnType<typeof createLoginUseCase>;
  readonly refresh: ReturnType<typeof createRefreshUseCase>;
  readonly logout: ReturnType<typeof createLogoutUseCase>;
  readonly getUser: ReturnType<typeof createGetUserUseCase>;
  readonly listUsers: ReturnType<typeof createListUsersUseCase>;
  readonly createUser: ReturnType<typeof createCreateUserUseCase>;
  readonly updateUser: ReturnType<typeof createUpdateUserUseCase>;
  readonly deleteUser: ReturnType<typeof createDeleteUserUseCase>;
  readonly listAuditLogs: ReturnType<typeof createListAuditLogsUseCase>;
}
