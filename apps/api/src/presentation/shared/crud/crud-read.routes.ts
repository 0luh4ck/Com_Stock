import { idParamSchema } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import { readGuards } from './crud-guards.js';
import { getSchema, listSchema } from './crud-schemas.js';
import type { CrudSpec, PageQuery } from './crud-spec.js';

export function registerCrudList<Entity, Create, Patch, Query extends PageQuery>(
  app: FastifyInstance,
  spec: CrudSpec<Entity, Create, Patch, Query>,
): void {
  app.route({
    method: 'GET',
    url: spec.path,
    preHandler: readGuards(spec),
    schema: listSchema(spec),
    handler: async (request) => {
      const query = spec.schemas.listQuery.parse(request.query);
      const { page, pageSize } = query;
      const result = await spec.useCases.list(query);
      return { items: result.items, page, pageSize, total: result.total };
    },
  });
}

export function registerCrudGet<Entity, Create, Patch, Query extends PageQuery>(
  app: FastifyInstance,
  spec: CrudSpec<Entity, Create, Patch, Query>,
): void {
  app.route({
    method: 'GET',
    url: `${spec.path}/:id`,
    preHandler: readGuards(spec),
    schema: getSchema(spec),
    handler: (request) => spec.useCases.get(idParamSchema.parse(request.params).id),
  });
}
