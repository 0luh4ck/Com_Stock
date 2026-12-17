import { existsSync } from 'node:fs';
import { join } from 'node:path';
import fastifyStatic from '@fastify/static';
import type { FastifyInstance } from 'fastify';

const API_PREFIX = '/api/';

export async function registerWebApp(app: FastifyInstance, webRoot: string): Promise<void> {
  if (!existsSync(join(webRoot, 'index.html'))) return;
  await app.register(fastifyStatic, { root: webRoot, wildcard: false });
  app.get('/*', (request, reply) => {
    if (request.url.startsWith(API_PREFIX)) {
      reply.callNotFound();
      return reply;
    }
    return reply.sendFile('index.html');
  });
}
