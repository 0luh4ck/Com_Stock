import {
  effectiveRateQuerySchema,
  exchangeRateSchema,
  type EffectiveRateQuery,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const base = { tags: ['exchange-rates'], security: BEARER_SECURITY };

export function registerEffectiveRateRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Querystring: EffectiveRateQuery }>({
    method: 'GET',
    url: '/exchange-rates/effective',
    preHandler: [services.authenticate, requirePermission('CATALOG_READ')],
    schema: {
      ...base,
      querystring: effectiveRateQuerySchema,
      response: { 200: exchangeRateSchema, ...ERROR_RESPONSES },
    },
    handler: (request) => services.exchangeRates.effective(request.query),
  });
}
