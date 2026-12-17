import {
  IMPORT_MAX_BYTES,
  importQuerySchema,
  importResultSchema,
  type ImportQuery,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

function registerProductImportRoute(scope: FastifyInstance, services: RouteServices): void {
  scope.route<{ Querystring: ImportQuery; Body: Buffer }>({
    method: 'POST',
    url: '/imports/products',
    onRequest: [services.authenticate, requirePermission('CATALOG_IMPORT')],
    bodyLimit: IMPORT_MAX_BYTES,
    schema: {
      tags: ['imports'],
      security: BEARER_SECURITY,
      querystring: importQuerySchema,
      response: { 201: importResultSchema, ...ERROR_RESPONSES },
    },
    handler: async (request, reply) => {
      const actor = authenticatedActor(request);
      const result = await services.importProducts(actor, request.query.filename, request.body);
      return reply.code(201).send(result);
    },
  });
}

export function registerImportRoutes(app: FastifyInstance, services: RouteServices): void {
  void app.register((scope, _options, done) => {
    const options = { parseAs: 'buffer', bodyLimit: IMPORT_MAX_BYTES } as const;
    scope.addContentTypeParser('application/octet-stream', options, (_request, body, next) => {
      next(null, body);
    });
    registerProductImportRoute(scope, services);
    done();
  });
}
