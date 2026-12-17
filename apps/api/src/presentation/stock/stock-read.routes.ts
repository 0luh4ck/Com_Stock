import {
  movementListQuerySchema,
  movementSchema,
  paginatedSchema,
  stockLevelListQuerySchema,
  stockLevelSchema,
  type MovementListQuery,
  type StockLevelListQuery,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

export function registerListMovementsRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Querystring: MovementListQuery }>({
    method: 'GET',
    url: '/movements',
    preHandler: [services.authenticate, requirePermission('CATALOG_READ')],
    schema: {
      tags: ['movements'],
      security: BEARER_SECURITY,
      querystring: movementListQuerySchema,
      response: { 200: paginatedSchema(movementSchema), ...ERROR_RESPONSES },
    },
    handler: async (request) => {
      const { page, pageSize } = request.query;
      const result = await services.listMovements(request.query);
      return { items: result.items, page, pageSize, total: result.total };
    },
  });
}

export function registerListStockLevelsRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Querystring: StockLevelListQuery }>({
    method: 'GET',
    url: '/stock-levels',
    preHandler: [services.authenticate, requirePermission('CATALOG_READ')],
    schema: {
      tags: ['stock'],
      security: BEARER_SECURITY,
      querystring: stockLevelListQuerySchema,
      response: { 200: paginatedSchema(stockLevelSchema), ...ERROR_RESPONSES },
    },
    handler: async (request) => {
      const { page, pageSize } = request.query;
      const result = await services.listStockLevels(request.query);
      return { items: result.items, page, pageSize, total: result.total };
    },
  });
}
