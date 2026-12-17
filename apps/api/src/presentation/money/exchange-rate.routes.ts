import {
  createExchangeRateSchema,
  exchangeRateListQuerySchema,
  exchangeRateSchema,
  paginatedSchema,
  type CreateExchangeRate,
  type ExchangeRateListQuery,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const base = { tags: ['exchange-rates'], security: BEARER_SECURITY };

export function registerListExchangeRatesRoute(
  app: FastifyInstance,
  services: RouteServices,
): void {
  app.route<{ Querystring: ExchangeRateListQuery }>({
    method: 'GET',
    url: '/exchange-rates',
    preHandler: [services.authenticate, requirePermission('CATALOG_READ')],
    schema: {
      ...base,
      querystring: exchangeRateListQuerySchema,
      response: { 200: paginatedSchema(exchangeRateSchema), ...ERROR_RESPONSES },
    },
    handler: async (request) => {
      const { page, pageSize } = request.query;
      const result = await services.exchangeRates.list(request.query);
      return { items: result.items, page, pageSize, total: result.total };
    },
  });
}

export function registerCreateExchangeRateRoute(
  app: FastifyInstance,
  services: RouteServices,
): void {
  app.route<{ Body: CreateExchangeRate }>({
    method: 'POST',
    url: '/exchange-rates',
    preHandler: [services.authenticate, requirePermission('EXCHANGE_RATE_WRITE')],
    schema: {
      ...base,
      body: createExchangeRateSchema,
      response: { 201: exchangeRateSchema, ...ERROR_RESPONSES },
    },
    handler: async (request, reply) => {
      const rate = await services.exchangeRates.create(request.body, authenticatedActor(request));
      return reply.code(201).send(rate);
    },
  });
}
