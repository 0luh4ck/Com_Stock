import { documentQuerySchema, idParamSchema, type DocumentQuery } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';
import { sendFile } from './send-file.js';

export function registerInventoryReportRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Params: { id: string }; Querystring: DocumentQuery }>({
    method: 'GET',
    url: '/documents/inventory-reports/:id',
    preHandler: [services.authenticate, requirePermission('EXPORT_REPORTS')],
    schema: {
      tags: ['documents'],
      security: BEARER_SECURITY,
      params: idParamSchema,
      querystring: documentQuerySchema,
      response: ERROR_RESPONSES,
    },
    handler: async (request, reply) =>
      sendFile(
        reply,
        await services.inventoryReportDocument(request.params.id, request.query.format),
      ),
  });
}

export function registerValuationRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Querystring: DocumentQuery }>({
    method: 'GET',
    url: '/documents/valuation',
    preHandler: [services.authenticate, requirePermission('EXPORT_REPORTS')],
    schema: {
      tags: ['documents'],
      security: BEARER_SECURITY,
      querystring: documentQuerySchema,
      response: ERROR_RESPONSES,
    },
    handler: async (request, reply) =>
      sendFile(reply, await services.valuationDocument(request.query.format)),
  });
}
