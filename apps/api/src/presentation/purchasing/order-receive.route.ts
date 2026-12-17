import {
  idParamSchema,
  receivePurchaseOrderSchema,
  receptionResultSchema,
  type ReceivePurchaseOrder,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

export function registerReceivePurchaseOrderRoute(
  app: FastifyInstance,
  services: RouteServices,
): void {
  app.route<{ Params: { id: string }; Body: ReceivePurchaseOrder }>({
    method: 'POST',
    url: '/purchase-orders/:id/receive',
    preHandler: [services.authenticate, requirePermission('PURCHASE_RECEIVE')],
    schema: {
      tags: ['purchase-orders'],
      security: BEARER_SECURITY,
      params: idParamSchema,
      body: receivePurchaseOrderSchema,
      response: { 200: receptionResultSchema, ...ERROR_RESPONSES },
    },
    handler: (request) =>
      services.receivePurchaseOrder(request.params.id, request.body, authenticatedActor(request)),
  });
}
