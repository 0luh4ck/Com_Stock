import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { registerCrudRoutes } from '../shared/crud/crud.routes.js';
import { locationSpec, warehouseSpec } from './location-specs.js';

export function registerLocationRoutes(app: FastifyInstance, services: RouteServices): void {
  registerCrudRoutes(app, warehouseSpec(services));
  registerCrudRoutes(app, locationSpec(services));
}
