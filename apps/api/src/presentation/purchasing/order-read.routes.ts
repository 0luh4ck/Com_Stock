import {
  idParamSchema,
  paginatedSchema,
  purchaseOrderListQuerySchema,
  purchaseOrderSchema,
  type PurchaseOrderListQuery,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const tags = ['purchase-orders'];
const guards = (services: RouteServices) => [
  services.authenticate,
  requirePermission('CATALOG_READ'),
];

const listSchema = {
  tags,
  security: BEARER_SECURITY,
  querystring: purchaseOrderListQuerySchema,
  response: { 200: paginatedSchema(purchaseOrderSchema), ...ERROR_RESPONSES },
};

export function registerListPurchaseOrdersRoute(
  app: FastifyInstance,
  services: RouteServices,
): void {
  app.route<{ Querystring: PurchaseOrderListQuery }>({
    method: 'GET',
    url: '/purchase-orders',
    preHandler: guards(services),
    schema: listSchema,
    handler: async (request) => {
      const { page, pageSize } = request.query;
      const result = await services.listPurchaseOrders(request.query);
      return { items: result.items, page, pageSize, total: result.total };
    },
  });
}

export function registerGetPurchaseOrderRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Params: { id: string } }>({
    method: 'GET',
    url: '/purchase-orders/:id',
    preHandler: guards(services),
    schema: {
      tags,
      security: BEARER_SECURITY,
      params: idParamSchema,
      response: { 200: purchaseOrderSchema, ...ERROR_RESPONSES },
    },
    handler: (request) => services.getPurchaseOrder(request.params.id),
  });
}
