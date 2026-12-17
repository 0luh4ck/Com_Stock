import {
  idParamSchema,
  paginatedSchema,
  publicUserSchema,
  userListQuerySchema,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import type { RouteServices } from '../route-services.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';
import { userManagerGuards } from './user-manager-guards.js';

const base = { tags: ['users'], security: BEARER_SECURITY };
const listSchema = {
  ...base,
  querystring: userListQuerySchema,
  response: { 200: paginatedSchema(publicUserSchema), ...ERROR_RESPONSES },
};
const getSchema = {
  ...base,
  params: idParamSchema,
  response: { 200: publicUserSchema, ...ERROR_RESPONSES },
};

export function registerListUsersRoute(app: FastifyInstance, services: RouteServices): void {
  app.withTypeProvider<ZodTypeProvider>().get('/users', {
    preHandler: userManagerGuards(services),
    schema: listSchema,
    handler: async (request) => {
      const { page, pageSize } = request.query;
      const result = await services.listUsers(request.query);
      return { items: result.items, page, pageSize, total: result.total };
    },
  });
}

export function registerGetUserRoute(app: FastifyInstance, services: RouteServices): void {
  app.withTypeProvider<ZodTypeProvider>().get('/users/:id', {
    preHandler: userManagerGuards(services),
    schema: getSchema,
    handler: (request) => services.getUser(request.params.id),
  });
}
