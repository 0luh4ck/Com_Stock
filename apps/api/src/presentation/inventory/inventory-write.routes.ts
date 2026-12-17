import {
  createInventorySchema,
  idParamSchema,
  inventorySchema,
  type CreateInventory,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const tags = ['inventories'];

export function registerCreateInventoryRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Body: CreateInventory }>({
    method: 'POST',
    url: '/inventories',
    preHandler: [services.authenticate, requirePermission('INVENTORY_CREATE')],
    schema: {
      tags,
      security: BEARER_SECURITY,
      body: createInventorySchema,
      response: { 201: inventorySchema, ...ERROR_RESPONSES },
    },
    handler: async (request, reply) => {
      const created = await services.createInventory(request.body, authenticatedActor(request));
      return reply.code(201).send(created);
    },
  });
}

export function registerStartInventoryRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Params: { id: string } }>({
    method: 'POST',
    url: '/inventories/:id/start',
    preHandler: [services.authenticate, requirePermission('INVENTORY_CREATE')],
    schema: {
      tags,
      security: BEARER_SECURITY,
      params: idParamSchema,
      response: { 200: inventorySchema, ...ERROR_RESPONSES },
    },
    handler: (request) => services.startInventory(request.params.id, authenticatedActor(request)),
  });
}
