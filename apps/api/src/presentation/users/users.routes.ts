import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { registerDeleteUserRoute } from './users-delete.route.js';
import { registerGetUserRoute, registerListUsersRoute } from './users-read.routes.js';
import { registerCreateUserRoute, registerUpdateUserRoute } from './users-write.routes.js';

export function registerUsersRoutes(app: FastifyInstance, services: RouteServices): void {
  registerListUsersRoute(app, services);
  registerGetUserRoute(app, services);
  registerCreateUserRoute(app, services);
  registerUpdateUserRoute(app, services);
  registerDeleteUserRoute(app, services);
}
