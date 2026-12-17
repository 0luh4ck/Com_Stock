import type { FastifyPluginAsync } from 'fastify';
import { registerAuditRoutes } from './audit/audit.routes.js';
import { registerAuthRoutes } from './auth/auth.routes.js';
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
  };
}
