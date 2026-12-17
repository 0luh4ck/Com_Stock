import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { registerCrudRoutes } from '../shared/crud/crud.routes.js';
import { partySpec, productSpec, unitSpec } from './catalog-specs.js';
import {
  registerSetComponentsRoute,
  registerSetProductUnitsRoute,
} from './product-structure.routes.js';

export function registerCatalogRoutes(app: FastifyInstance, services: RouteServices): void {
  registerCrudRoutes(app, unitSpec(services));
  registerCrudRoutes(app, productSpec(services));
  registerCrudRoutes(app, partySpec(services));
  registerSetProductUnitsRoute(app, services);
  registerSetComponentsRoute(app, services);
}
