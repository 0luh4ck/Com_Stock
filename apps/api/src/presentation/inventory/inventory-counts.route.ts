import {
  idParamSchema,
  inventorySchema,
  recordCountsSchema,
  type RecordCounts,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

export function registerRecordCountsRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Params: { id: string }; Body: RecordCounts }>({
    method: 'PUT',
    url: '/inventories/:id/counts',
    preHandler: [services.authenticate, requirePermission('INVENTORY_COUNT')],
    schema: {
      tags: ['inventories'],
      security: BEARER_SECURITY,
      params: idParamSchema,
      body: recordCountsSchema,
      response: { 200: inventorySchema, ...ERROR_RESPONSES },
    },
    handler: (request) =>
      services.recordCounts(request.params.id, request.body, authenticatedActor(request)),
  });
}
