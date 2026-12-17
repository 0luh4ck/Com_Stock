import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { registerClosePeriodRoute, registerCloseYearRoute } from './period-close.routes.js';
import { registerListPeriodsRoute } from './period-read.route.js';

export function registerPeriodRoutes(app: FastifyInstance, services: RouteServices): void {
  registerListPeriodsRoute(app, services);
  registerClosePeriodRoute(app, services);
  registerCloseYearRoute(app, services);
}
