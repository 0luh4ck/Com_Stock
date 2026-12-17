import {
  idParamSchema,
  inventoryLineListQuerySchema,
  inventoryLineSchema,
  paginatedSchema,
  type InventoryLineListQuery,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const schema = {
  tags: ['inventories'],
  security: BEARER_SECURITY,
  params: idParamSchema,
  querystring: inventoryLineListQuerySchema,
  response: { 200: paginatedSchema(inventoryLineSchema), ...ERROR_RESPONSES },
};

export function registerListInventoryLinesRoute(
  app: FastifyInstance,
  services: RouteServices,
): void {
  app.route<{ Params: { id: string }; Querystring: InventoryLineListQuery }>({
    method: 'GET',
    url: '/inventories/:id/lines',
    preHandler: [services.authenticate, requirePermission('CATALOG_READ')],
    schema,
    handler: async (request) => {
      const { page, pageSize } = request.query;
      const result = await services.listInventoryLines(request.params.id, request.query);
      return { items: result.items, page, pageSize, total: result.total };
    },
  });
}
