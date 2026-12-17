import type { FastifyInstance } from 'fastify';
import type { RouteServices } from '../route-services.js';
import { requirePermission } from '../shared/authentication.js';
import { openStream } from './sse-stream.js';

export function registerEventsRoute(app: FastifyInstance, services: RouteServices): void {
  const closers = new Set<() => void>();
  app.addHook('onClose', () => {
    for (const close of closers) close();
  });
  app.route({
    method: 'GET',
    url: '/events',
    preHandler: [services.authenticate, requirePermission('CATALOG_READ')],
    schema: { tags: ['alerts'], hide: false },
    handler: (request, reply) => {
      const close = openStream(reply, services.eventHub, services.heartbeatMilliseconds);
      closers.add(close);
      request.raw.on('close', () => closers.delete(close));
    },
  });
}
