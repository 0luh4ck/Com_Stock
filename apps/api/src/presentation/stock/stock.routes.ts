import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { registerMovementWriteRoutes } from './movement-routes.js';
import { registerListMovementsRoute, registerListStockLevelsRoute } from './stock-read.routes.js';

export function registerStockRoutes(app: FastifyInstance, services: RouteServices): void {
  registerMovementWriteRoutes(app, services);
  registerListMovementsRoute(app, services);
  registerListStockLevelsRoute(app, services);
}
