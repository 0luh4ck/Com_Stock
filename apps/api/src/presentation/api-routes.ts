import type { FastifyPluginAsync } from 'fastify';
import { registerAlertRoutes } from './alerts/alerts.routes.js';
import { registerAuditRoutes } from './audit/audit.routes.js';
import { registerAuthRoutes } from './auth/auth.routes.js';
import { registerCatalogRoutes } from './catalog/catalog.routes.js';
import { registerInventoryRoutes } from './inventory/inventory.routes.js';
import { registerLocationRoutes } from './locations/location.routes.js';
import { registerPeriodRoutes } from './periods/period.routes.js';
import { registerPurchasingRoutes } from './purchasing/purchasing.routes.js';
import { registerStockRoutes } from './stock/stock.routes.js';
import { registerMoneyRoutes } from './money/money.routes.js';
import type { RouteServices } from './route-services.js';
import { registerUsersRoutes } from './users/users.routes.js';

export function createApiPlugin(services: RouteServices): FastifyPluginAsync {
  return async (api) => {
    await api.register(
      async (auth) => {
        registerAuthRoutes(auth, services);
      },
      { prefix: '/auth' },
    );
    registerUsersRoutes(api, services);
    registerAuditRoutes(api, services);
    registerCatalogRoutes(api, services);
    registerLocationRoutes(api, services);
    registerMoneyRoutes(api, services);
    registerStockRoutes(api, services);
    registerPeriodRoutes(api, services);
    registerInventoryRoutes(api, services);
    registerPurchasingRoutes(api, services);
    registerAlertRoutes(api, services);
  };
}
