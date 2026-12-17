import {
  idParamSchema,
  inventoryListQuerySchema,
  inventorySchema,
  paginatedSchema,
  type InventoryListQuery,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const tags = ['inventories'];
const guards = (services: RouteServices) => [
  services.authenticate,
  requirePermission('CATALOG_READ'),
];

export function registerListInventoriesRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Querystring: InventoryListQuery }>({
    method: 'GET',
    url: '/inventories',
    preHandler: guards(services),
    schema: {
      tags,
      security: BEARER_SECURITY,
      querystring: inventoryListQuerySchema,
      response: { 200: paginatedSchema(inventorySchema), ...ERROR_RESPONSES },
    },
    handler: async (request) => {
      const { page, pageSize } = request.query;
      const result = await services.listInventories(request.query);
      return { items: result.items, page, pageSize, total: result.total };
    },
  });
}

export function registerGetInventoryRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Params: { id: string } }>({
    method: 'GET',
    url: '/inventories/:id',
    preHandler: guards(services),
    schema: {
      tags,
      security: BEARER_SECURITY,
      params: idParamSchema,
      response: { 200: inventorySchema, ...ERROR_RESPONSES },
    },
    handler: (request) => services.getInventory(request.params.id),
  });
}
