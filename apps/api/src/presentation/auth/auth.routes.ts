import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { registerLoginRoute } from './login.route.js';
import { registerLogoutRoute, registerMeRoute } from './logout-me.routes.js';
import { registerRefreshRoute } from './refresh.route.js';

export function registerAuthRoutes(app: FastifyInstance, services: RouteServices): void {
  registerLoginRoute(app, services);
  registerRefreshRoute(app, services);
  registerLogoutRoute(app, services);
  registerMeRoute(app, services);
}
