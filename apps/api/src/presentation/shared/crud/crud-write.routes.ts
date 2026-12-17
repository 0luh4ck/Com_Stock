import { idParamSchema } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import { authenticatedActor } from '../authentication.js';
import { writeGuards } from './crud-guards.js';
import { createSchema, updateSchema } from './crud-schemas.js';
import type { CrudSpec, PageQuery } from './crud-spec.js';

export function registerCrudCreate<Entity, Create, Patch, Query extends PageQuery>(
  app: FastifyInstance,
  spec: CrudSpec<Entity, Create, Patch, Query>,
): void {
  app.route({
    method: 'POST',
    url: spec.path,
    preHandler: writeGuards(spec),
    schema: createSchema(spec),
    handler: async (request, reply) => {
      const data = spec.schemas.create.parse(request.body);
      const entity = await spec.useCases.create(data, authenticatedActor(request));
      return reply.code(201).send(entity);
    },
  });
}

export function registerCrudUpdate<Entity, Create, Patch, Query extends PageQuery>(
  app: FastifyInstance,
  spec: CrudSpec<Entity, Create, Patch, Query>,
): void {
  app.route({
    method: 'PATCH',
    url: `${spec.path}/:id`,
    preHandler: writeGuards(spec),
    schema: updateSchema(spec),
    handler: (request) => {
      const { id } = idParamSchema.parse(request.params);
      const patch = spec.schemas.update.parse(request.body);
      return spec.useCases.update(id, patch, authenticatedActor(request));
    },
  });
}
