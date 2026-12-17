import { createCurrencySchema, currencySchema, type CreateCurrency } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const base = { tags: ['currencies'], security: BEARER_SECURITY };

export function registerListCurrenciesRoute(app: FastifyInstance, services: RouteServices): void {
  app.route({
    method: 'GET',
    url: '/currencies',
    preHandler: [services.authenticate, requirePermission('CATALOG_READ')],
    schema: { ...base, response: { 200: z.array(currencySchema), ...ERROR_RESPONSES } },
    handler: () => services.currencies.list(),
  });
}

export function registerCreateCurrencyRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Body: CreateCurrency }>({
    method: 'POST',
    url: '/currencies',
    preHandler: [services.authenticate, requirePermission('SETTINGS_WRITE')],
    schema: {
      ...base,
      body: createCurrencySchema,
      response: { 201: currencySchema, ...ERROR_RESPONSES },
    },
    handler: async (request, reply) => {
      const currency = await services.currencies.create(request.body, authenticatedActor(request));
      return reply.code(201).send(currency);
    },
  });
}
