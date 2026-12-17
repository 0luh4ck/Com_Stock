import { currencySchema, updateCurrencySchema, type UpdateCurrency } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const codeParams = z.strictObject({ code: z.string().regex(/^[A-Z]{3}$/) });
const base = { tags: ['currencies'], security: BEARER_SECURITY };

export function registerUpdateCurrencyRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Params: { code: string }; Body: UpdateCurrency }>({
    method: 'PATCH',
    url: '/currencies/:code',
    preHandler: [services.authenticate, requirePermission('SETTINGS_WRITE')],
    schema: {
      ...base,
      params: codeParams,
      body: updateCurrencySchema,
      response: { 200: currencySchema, ...ERROR_RESPONSES },
    },
    handler: (request) =>
      services.currencies.update(request.params.code, request.body, authenticatedActor(request)),
  });
}
