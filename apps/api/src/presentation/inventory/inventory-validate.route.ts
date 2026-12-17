import { idParamSchema, inventoryValidationSchema } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

export function registerValidateInventoryRoute(
  app: FastifyInstance,
  services: RouteServices,
): void {
  app.route<{ Params: { id: string } }>({
    method: 'POST',
    url: '/inventories/:id/validate',
    preHandler: [services.authenticate, requirePermission('INVENTORY_VALIDATE')],
    schema: {
      tags: ['inventories'],
      security: BEARER_SECURITY,
      params: idParamSchema,
      response: { 200: inventoryValidationSchema, ...ERROR_RESPONSES },
    },
    handler: (request) =>
      services.validateInventory(request.params.id, authenticatedActor(request)),
  });
}
