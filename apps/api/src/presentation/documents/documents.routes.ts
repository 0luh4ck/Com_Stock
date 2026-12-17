import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { registerNoteRoutes } from './note.routes.js';
import { registerInventoryReportRoute, registerValuationRoute } from './report.routes.js';
import { registerLabelRoutes } from './label.routes.js';

export function registerDocumentRoutes(app: FastifyInstance, services: RouteServices): void {
  registerNoteRoutes(app, services);
  registerInventoryReportRoute(app, services);
  registerValuationRoute(app, services);
  registerLabelRoutes(app, services);
}
