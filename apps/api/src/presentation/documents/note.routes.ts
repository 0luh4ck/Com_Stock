import { documentQuerySchema, groupReferenceParamSchema, type DocumentQuery } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';
import { sendFile } from './send-file.js';

type NoteService = 'receiptNote' | 'deliveryNote';

const noteSchema = {
  tags: ['documents'],
  security: BEARER_SECURITY,
  params: groupReferenceParamSchema,
  querystring: documentQuerySchema,
  response: ERROR_RESPONSES,
};

function registerNote(
  app: FastifyInstance,
  services: RouteServices,
  url: string,
  name: NoteService,
) {
  app.route<{ Params: { groupReference: string }; Querystring: DocumentQuery }>({
    method: 'GET',
    url,
    preHandler: [services.authenticate, requirePermission('EXPORT_DOCUMENTS')],
    schema: noteSchema,
    handler: async (request, reply) =>
      sendFile(reply, await services[name](request.params.groupReference, request.query.format)),
  });
}

export function registerNoteRoutes(app: FastifyInstance, services: RouteServices): void {
  registerNote(app, services, '/documents/receipt-notes/:groupReference', 'receiptNote');
  registerNote(app, services, '/documents/delivery-notes/:groupReference', 'deliveryNote');
}
