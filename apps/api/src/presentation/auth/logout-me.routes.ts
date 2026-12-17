import { publicUserSchema } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor } from '../shared/authentication.js';
import {
  BEARER_SECURITY,
  ERROR_RESPONSES,
  NO_CONTENT_RESPONSES,
} from '../shared/error-responses.js';
import { clearRefreshCookie, readRefreshCookie } from './refresh-cookie.js';

const logoutSchema = { tags: ['auth'], response: NO_CONTENT_RESPONSES };
const meSchema = {
  tags: ['auth'],
  security: BEARER_SECURITY,
  response: { 200: publicUserSchema, ...ERROR_RESPONSES },
};

export function registerLogoutRoute(app: FastifyInstance, services: RouteServices): void {
  app.withTypeProvider<ZodTypeProvider>().post('/logout', {
    schema: logoutSchema,
    handler: async (request, reply) => {
      await services.logout({ rawToken: readRefreshCookie(request), ipAddress: request.ip });
      clearRefreshCookie(reply);
      return reply.code(204).send(null);
    },
  });
}

export function registerMeRoute(app: FastifyInstance, services: RouteServices): void {
  app.withTypeProvider<ZodTypeProvider>().get('/me', {
    preHandler: services.authenticate,
    schema: meSchema,
    handler: (request) => services.getUser(authenticatedActor(request).userId),
  });
}
