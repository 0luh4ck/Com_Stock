import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import {
  registerGetInventoryRoute,
  registerListInventoriesRoute,
} from './inventory-read.routes.js';
import { registerRecordCountsRoute } from './inventory-counts.route.js';
import { registerListInventoryLinesRoute } from './inventory-lines.route.js';
import { registerValidateInventoryRoute } from './inventory-validate.route.js';
import {
  registerCreateInventoryRoute,
  registerStartInventoryRoute,
} from './inventory-write.routes.js';

export function registerInventoryRoutes(app: FastifyInstance, services: RouteServices): void {
  registerListInventoriesRoute(app, services);
  registerGetInventoryRoute(app, services);
  registerListInventoryLinesRoute(app, services);
  registerCreateInventoryRoute(app, services);
  registerStartInventoryRoute(app, services);
  registerRecordCountsRoute(app, services);
  registerValidateInventoryRoute(app, services);
}
