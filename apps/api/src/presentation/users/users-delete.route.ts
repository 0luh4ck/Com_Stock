import { idParamSchema } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor } from '../shared/authentication.js';
import { BEARER_SECURITY, NO_CONTENT_RESPONSES } from '../shared/error-responses.js';
import { userManagerGuards } from './user-manager-guards.js';

const deleteSchema = {
  tags: ['users'],
  security: BEARER_SECURITY,
  params: idParamSchema,
  response: NO_CONTENT_RESPONSES,
};

export function registerDeleteUserRoute(app: FastifyInstance, services: RouteServices): void {
  app.withTypeProvider<ZodTypeProvider>().delete('/users/:id', {
    preHandler: userManagerGuards(services),
    schema: deleteSchema,
    handler: async (request, reply) => {
      await services.deleteUser(request.params.id, authenticatedActor(request));
      return reply.code(204).send(null);
    },
  });
}
