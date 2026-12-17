import { idParamSchema, labelQuerySchema, type LabelQuery } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';
import { sendFile } from './send-file.js';

type LabelService = 'productLabel' | 'locationLabel';

const labelSchema = {
  tags: ['labels'],
  security: BEARER_SECURITY,
  params: idParamSchema,
  querystring: labelQuerySchema,
  response: ERROR_RESPONSES,
};

function registerLabel(
  app: FastifyInstance,
  services: RouteServices,
  url: string,
  name: LabelService,
) {
  app.route<{ Params: { id: string }; Querystring: LabelQuery }>({
    method: 'GET',
    url,
    preHandler: [services.authenticate, requirePermission('EXPORT_DOCUMENTS')],
    schema: labelSchema,
    handler: async (request, reply) =>
      sendFile(reply, await services[name](request.params.id, request.query.type)),
  });
}

export function registerLabelRoutes(app: FastifyInstance, services: RouteServices): void {
  registerLabel(app, services, '/labels/products/:id', 'productLabel');
  registerLabel(app, services, '/labels/locations/:id', 'locationLabel');
}
