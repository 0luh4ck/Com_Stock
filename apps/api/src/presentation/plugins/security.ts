import cookie from '@fastify/cookie';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import type { FastifyInstance } from 'fastify';
import { DomainError } from '../../domain/shared/errors.js';
import type { AppConfig } from '../../infrastructure/config/app-config.js';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function allowedOrigins(config: AppConfig): ReadonlySet<string> {
  return new Set([
    config.webOrigin,
    `http://localhost:${config.port}`,
    `http://127.0.0.1:${config.port}`,
  ]);
}

export async function registerSecurity(app: FastifyInstance, config: AppConfig): Promise<void> {
  await app.register(helmet);
  await app.register(cookie);
  await app.register(rateLimit, { global: false });
  const origins = allowedOrigins(config);
  app.addHook('onRequest', async (request) => {
    const origin = request.headers.origin;
    if (MUTATING_METHODS.has(request.method) && origin !== undefined && !origins.has(origin)) {
      throw new DomainError('FORBIDDEN_ORIGIN', 'Origine non autorisée');
    }
  });
}
