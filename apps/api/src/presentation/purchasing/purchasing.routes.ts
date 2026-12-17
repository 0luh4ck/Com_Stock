import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import {
  registerGetPurchaseOrderRoute,
  registerListPurchaseOrdersRoute,
} from './order-read.routes.js';
import {
  registerCreatePurchaseOrderRoute,
  registerUpdatePurchaseOrderRoute,
} from './order-write.routes.js';
import { registerOrderActionRoutes } from './order-actions.routes.js';
import { registerReceivePurchaseOrderRoute } from './order-receive.route.js';

export function registerPurchasingRoutes(app: FastifyInstance, services: RouteServices): void {
  registerListPurchaseOrdersRoute(app, services);
  registerGetPurchaseOrderRoute(app, services);
  registerCreatePurchaseOrderRoute(app, services);
  registerUpdatePurchaseOrderRoute(app, services);
  registerOrderActionRoutes(app, services);
  registerReceivePurchaseOrderRoute(app, services);
}
