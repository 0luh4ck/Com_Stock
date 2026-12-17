import {
  idParamSchema,
  productDetailSchema,
  setComponentsSchema,
  setProductUnitsSchema,
  type SetComponents,
  type SetProductUnits,
} from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { authenticatedActor, requirePermission } from '../shared/authentication.js';
import { BEARER_SECURITY, ERROR_RESPONSES } from '../shared/error-responses.js';

const response = { 200: productDetailSchema, ...ERROR_RESPONSES };
const base = { tags: ['products'], security: BEARER_SECURITY, params: idParamSchema, response };

export function registerSetProductUnitsRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Params: { id: string }; Body: SetProductUnits }>({
    method: 'PUT',
    url: '/products/:id/units',
    preHandler: [services.authenticate, requirePermission('CATALOG_WRITE')],
    schema: { ...base, body: setProductUnitsSchema },
    handler: (request) =>
      services.setProductUnits(request.params.id, request.body, authenticatedActor(request)),
  });
}

export function registerSetComponentsRoute(app: FastifyInstance, services: RouteServices): void {
  app.route<{ Params: { id: string }; Body: SetComponents }>({
    method: 'PUT',
    url: '/products/:id/components',
    preHandler: [services.authenticate, requirePermission('CATALOG_WRITE')],
    schema: { ...base, body: setComponentsSchema },
    handler: (request) =>
      services.setComponents(request.params.id, request.body, authenticatedActor(request)),
  });
}
