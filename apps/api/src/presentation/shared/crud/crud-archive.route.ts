import { idParamSchema } from '@stock/shared';
import type { FastifyInstance } from 'fastify';
import { authenticatedActor } from '../authentication.js';
import { archiveSchema } from './crud-schemas.js';
import { writeGuards } from './crud-guards.js';
import type { CrudSpec, PageQuery } from './crud-spec.js';

export function registerCrudArchive<Entity, Create, Patch, Query extends PageQuery>(
  app: FastifyInstance,
  spec: CrudSpec<Entity, Create, Patch, Query>,
): void {
  app.route({
    method: 'DELETE',
    url: `${spec.path}/:id`,
    preHandler: writeGuards(spec),
    schema: archiveSchema(spec),
    handler: async (request, reply) => {
      const { id } = idParamSchema.parse(request.params);
      await spec.useCases.archive(id, authenticatedActor(request));
      return reply.code(204).send(null);
    },
  });
}
