import type { Writable } from 'node:stream';
import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import { createRouteServices } from './composition/route-services.js';
import type { Clock } from './domain/shared/clock.js';
import type { AppConfig } from './infrastructure/config/app-config.js';
import type { PrismaClient } from './infrastructure/generated/prisma/client.js';
import { systemClock } from './infrastructure/security/system-clock.js';
import { createApiPlugin } from './presentation/api-routes.js';
import { createLogger } from './presentation/plugins/logger.js';
import { registerSecurity } from './presentation/plugins/security.js';
import { registerWebApp } from './presentation/plugins/web-static.js';
import { registerSwagger } from './presentation/plugins/swagger.js';
import { registerErrorHandler } from './presentation/shared/error-handler.js';

export interface AppOptions {
  readonly config: AppConfig;
  readonly prisma: PrismaClient;
  readonly clock?: Clock;
  readonly logStream?: Writable;
  readonly webRoot?: string;
}

function loggerFor(options: AppOptions) {
  const silent = options.config.nodeEnv === 'test' && options.logStream === undefined;
  return createLogger(silent ? 'silent' : 'info', options.logStream);
}

export async function buildApp(options: AppOptions): Promise<FastifyInstance> {
  const app = Fastify({ loggerInstance: loggerFor(options), trustProxy: false });
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.decorateRequest('auth', undefined);
  registerErrorHandler(app);
  await registerSecurity(app, options.config);
  await registerSwagger(app);
  const services = await createRouteServices(
    options.config,
    options.prisma,
    options.clock ?? systemClock,
  );
  await app.register(createApiPlugin(services), { prefix: '/api/v1' });
  if (options.webRoot) await registerWebApp(app, options.webRoot);
  return app;
}
