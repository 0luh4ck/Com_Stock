import { auditListQuerySchema, auditLogSchema, paginatedSchema } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const listSchema = {
  tags: ['audit'],
  security: BEARER_SECURITY,
  querystring: auditListQuerySchema,
  response: { 200: paginatedSchema(auditLogSchema), ...ERROR_RESPONSES },
};

export function registerAuditRoutes(app: FastifyInstance, services: RouteServices): void {
  app.withTypeProvider<ZodTypeProvider>().get('/audit-logs', {
    preHandler: [services.authenticate, requirePermission('AUDIT_READ')],
    schema: listSchema,
    handler: async (request) => {
      const { page, pageSize } = request.query;
      const result = await services.listAuditLogs(request.query);
      const items = result.items.map((record) => ({
        ...record,
        occurredAt: record.occurredAt.toISOString(),
      }));
      return { items, page, pageSize, total: result.total };
    },
  });
}
