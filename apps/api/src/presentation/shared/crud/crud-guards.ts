import type { preHandlerAsyncHookHandler } from 'fastify';
import { requirePermission } from '../authentication.js';
import type { CrudSpec, PageQuery } from './crud-spec.js';

export function readGuards<Entity, Create, Patch, Query extends PageQuery>(
  spec: CrudSpec<Entity, Create, Patch, Query>,
): preHandlerAsyncHookHandler[] {
  return [spec.authenticate, requirePermission(spec.readPermission)];
}

export function writeGuards<Entity, Create, Patch, Query extends PageQuery>(
  spec: CrudSpec<Entity, Create, Patch, Query>,
): preHandlerAsyncHookHandler[] {
  return [spec.authenticate, requirePermission(spec.writePermission)];
}
