import {
  createPurchaseOrderSchema,
  idParamSchema,
  purchaseOrderSchema,
  updatePurchaseOrderSchema,
  type CreatePurchaseOrder,
  type UpdatePurchaseOrder,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const tags = ['purchase-orders'];
const guards = (services: RouteServices) => [
  services.authenticate,
  requirePermission('PURCHASE_WRITE'),
];

export function registerCreatePurchaseOrderRoute(
  app: FastifyInstance,
  services: RouteServices,
): void {
  app.route<{ Body: CreatePurchaseOrder }>({
    method: 'POST',
    url: '/purchase-orders',
    preHandler: guards(services),
    schema: {
      tags,
      security: BEARER_SECURITY,
      body: createPurchaseOrderSchema,
      response: { 201: purchaseOrderSchema, ...ERROR_RESPONSES },
    },
    handler: async (request, reply) => {
      const created = await services.createPurchaseOrder(request.body, authenticatedActor(request));
      return reply.code(201).send(created);
    },
  });
}

export function registerUpdatePurchaseOrderRoute(
  app: FastifyInstance,
  services: RouteServices,
): void {
  app.route<{ Params: { id: string }; Body: UpdatePurchaseOrder }>({
    method: 'PATCH',
    url: '/purchase-orders/:id',
    preHandler: guards(services),
    schema: {
      tags,
      security: BEARER_SECURITY,
      params: idParamSchema,
      body: updatePurchaseOrderSchema,
      response: { 200: purchaseOrderSchema, ...ERROR_RESPONSES },
    },
    handler: (request) =>
      services.updatePurchaseOrder(request.params.id, request.body, authenticatedActor(request)),
  });
}
