import { dashboardSchema, hasPermission } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import { UnauthenticatedError } from '../../domain/auth/auth-errors.js';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

export function registerDashboardRoute(app: FastifyInstance, services: RouteServices): void {
  app.route({
    method: 'GET',
    url: '/dashboard',
    preHandler: [services.authenticate, requirePermission('CATALOG_READ')],
    schema: {
      tags: ['dashboard'],
      security: BEARER_SECURITY,
      response: { 200: dashboardSchema, ...ERROR_RESPONSES },
    },
    handler: (request) => {
      if (!request.auth) throw new UnauthenticatedError();
      return services.getDashboard(hasPermission(request.auth.role, 'REPORT_READ'));
    },
  });
}
