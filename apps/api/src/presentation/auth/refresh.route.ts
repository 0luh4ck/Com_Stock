import { loginResponseSchema } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { RouteServices } from '../route-services.js';
import { ERROR_RESPONSES } from '../shared/error-responses.js';
import { clearRefreshCookie, readRefreshCookie } from './refresh-cookie.js';
import { sendSession } from './session-response.js';

const refreshSchema = {
  tags: ['auth'],
  response: { 200: loginResponseSchema, ...ERROR_RESPONSES },
};

export function registerRefreshRoute(app: FastifyInstance, services: RouteServices): void {
  app.withTypeProvider<ZodTypeProvider>().post('/refresh', {
    schema: refreshSchema,
    handler: async (request, reply) => {
      const rawToken = readRefreshCookie(request) ?? '';
      try {
        return sendSession(reply, await services.refresh({ rawToken, ipAddress: request.ip }));
      } catch (error: unknown) {
        clearRefreshCookie(reply);
        throw error;
      }
    },
  });
}
