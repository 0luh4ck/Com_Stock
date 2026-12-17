import { loginBodySchema, loginResponseSchema } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { RouteServices } from '../route-services.js';
import { ERROR_RESPONSES } from '../shared/error-responses.js';
import { sendSession } from './session-response.js';

const loginSchema = {
  tags: ['auth'],
  body: loginBodySchema,
  response: { 200: loginResponseSchema, ...ERROR_RESPONSES },
};

export function registerLoginRoute(app: FastifyInstance, services: RouteServices): void {
  const rateLimit = { max: services.loginRateLimitPerMinute, timeWindow: '1 minute' };
  app.withTypeProvider<ZodTypeProvider>().post('/login', {
    config: { rateLimit },
    schema: loginSchema,
    handler: async (request, reply) => {
      const result = await services.login({ ...request.body, ipAddress: request.ip });
      return sendSession(reply, result);
    },
  });
}
