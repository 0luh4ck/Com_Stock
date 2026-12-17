import type { preHandlerAsyncHookHandler } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';

export function userManagerGuards(services: RouteServices): preHandlerAsyncHookHandler[] {
  return [services.authenticate, requirePermission('USER_MANAGE')];
}
