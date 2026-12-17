import {
  createUserBodySchema,
  idParamSchema,
  publicUserSchema,
  updateUserBodySchema,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';
import { userManagerGuards } from './user-manager-guards.js';

const base = { tags: ['users'], security: BEARER_SECURITY };
const createSchema = {
  ...base,
  body: createUserBodySchema,
  response: { 201: publicUserSchema, ...ERROR_RESPONSES },
};
const updateSchema = {
  ...base,
  params: idParamSchema,
  body: updateUserBodySchema,
  response: { 200: publicUserSchema, ...ERROR_RESPONSES },
};

export function registerCreateUserRoute(app: FastifyInstance, services: RouteServices): void {
  app.withTypeProvider<ZodTypeProvider>().post('/users', {
    preHandler: userManagerGuards(services),
    schema: createSchema,
    handler: async (request, reply) => {
      const user = await services.createUser(request.body, authenticatedActor(request));
      return reply.code(201).send(user);
    },
  });
}

export function registerUpdateUserRoute(app: FastifyInstance, services: RouteServices): void {
  app.withTypeProvider<ZodTypeProvider>().patch('/users/:id', {
    preHandler: userManagerGuards(services),
    schema: updateSchema,
    handler: (request) =>
      services.updateUser(request.params.id, request.body, authenticatedActor(request)),
  });
}
