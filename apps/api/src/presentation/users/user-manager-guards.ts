import type { onRequestAsyncHookHandler } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';

export function userManagerGuards(services: RouteServices): onRequestAsyncHookHandler[] {
  return [services.authenticate, requirePermission('USER_MANAGE')];
}
