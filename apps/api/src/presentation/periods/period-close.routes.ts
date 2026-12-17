import {
  closePeriodSchema,
  closeYearSchema,
  closedPeriodsSchema,
  periodSchema,
  type ClosePeriod,
  type CloseYear,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const tags = ['periods'];

export function registerClosePeriodRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Body: ClosePeriod }>({
    method: 'POST',
    url: '/periods/close',
    preHandler: [services.authenticate, requirePermission('PERIOD_CLOSE')],
    schema: {
      tags,
      security: BEARER_SECURITY,
      body: closePeriodSchema,
      response: { 201: periodSchema, ...ERROR_RESPONSES },
    },
    handler: async (request, reply) => {
      const period = await services.closePeriod(request.body, authenticatedActor(request));
      return reply.code(201).send(period);
    },
  });
}

export function registerCloseYearRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Body: CloseYear }>({
    method: 'POST',
    url: '/periods/close-year',
    preHandler: [services.authenticate, requirePermission('PERIOD_CLOSE')],
    schema: {
      tags,
      security: BEARER_SECURITY,
      body: closeYearSchema,
      response: { 201: closedPeriodsSchema, ...ERROR_RESPONSES },
    },
    handler: async (request, reply) => {
      const periods = await services.closeYear(request.body, authenticatedActor(request));
      return reply.code(201).send({ periods: [...periods] });
    },
  });
}
