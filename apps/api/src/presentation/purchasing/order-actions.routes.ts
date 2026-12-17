import { idParamSchema, purchaseOrderSchema } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

type Transition = 'orderPurchaseOrder' | 'cancelPurchaseOrder';

function registerTransition(
  app: FastifyInstance,
  services: RouteServices,
  action: { readonly url: string; readonly service: Transition },
): void {
  app.route<{ Params: { id: string } }>({
    method: 'POST',
    url: action.url,
    preHandler: [services.authenticate, requirePermission('PURCHASE_WRITE')],
    schema: {
      tags: ['purchase-orders'],
      security: BEARER_SECURITY,
      params: idParamSchema,
      response: { 200: purchaseOrderSchema, ...ERROR_RESPONSES },
    },
    handler: (request) => services[action.service](request.params.id, authenticatedActor(request)),
  });
}

export function registerOrderActionRoutes(app: FastifyInstance, services: RouteServices): void {
  registerTransition(app, services, {
    url: '/purchase-orders/:id/order',
    service: 'orderPurchaseOrder',
  });
  registerTransition(app, services, {
    url: '/purchase-orders/:id/cancel',
    service: 'cancelPurchaseOrder',
  });
}
