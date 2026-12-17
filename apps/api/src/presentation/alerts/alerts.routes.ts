import {
  alertListQuerySchema,
  alertSchema,
  paginatedSchema,
  type AlertListQuery,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';
import { registerDashboardRoute } from '../dashboard/dashboard.route.js';
import { registerEventsRoute } from './events.route.js';

const schema = {
  tags: ['alerts'],
  security: BEARER_SECURITY,
  querystring: alertListQuerySchema,
  response: { 200: paginatedSchema(alertSchema), ...ERROR_RESPONSES },
};

export function registerAlertRoutes(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Querystring: AlertListQuery }>({
    method: 'GET',
    url: '/alerts',
    preHandler: [services.authenticate, requirePermission('CATALOG_READ')],
    schema,
    handler: async (request) => {
      const { page, pageSize } = request.query;
      const result = await services.listAlerts(request.query);
      return { items: result.items, page, pageSize, total: result.total };
    },
  });
  registerEventsRoute(app, services);
  registerDashboardRoute(app, services);
}
