import type { FastifyInstance } from 'fastify';
import { registerCrudArchive } from './crud-archive.route.js';
import { registerCrudGet, registerCrudList } from './crud-read.routes.js';
import type { CrudSpec, PageQuery } from './crud-spec.js';
import { registerCrudCreate, registerCrudUpdate } from './crud-write.routes.js';

export function registerCrudRoutes<Entity, Create, Patch, Query extends PageQuery>(
  app: FastifyInstance,
  spec: CrudSpec<Entity, Create, Patch, Query>,
): void {
  registerCrudList(app, spec);
  registerCrudGet(app, spec);
  registerCrudCreate(app, spec);
  registerCrudUpdate(app, spec);
  registerCrudArchive(app, spec);
}
