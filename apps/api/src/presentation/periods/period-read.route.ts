import {
  paginatedSchema,
  periodListQuerySchema,
  periodSchema,
  type PeriodListQuery,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

export function registerListPeriodsRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Querystring: PeriodListQuery }>({
    method: 'GET',
    url: '/periods',
    preHandler: [services.authenticate, requirePermission('CATALOG_READ')],
    schema: {
      tags: ['periods'],
      security: BEARER_SECURITY,
      querystring: periodListQuerySchema,
      response: { 200: paginatedSchema(periodSchema), ...ERROR_RESPONSES },
    },
    handler: async (request) => {
      const { page, pageSize } = request.query;
      const result = await services.listPeriods(request.query);
      return { items: result.items, page, pageSize, total: result.total };
    },
  });
}
