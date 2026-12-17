import { createListAuditLogsUseCase } from '../application/audit/list-audit-logs.use-case.js';
import { createLoginUseCase } from '../application/auth/login.use-case.js';
import { createLogoutUseCase } from '../application/auth/logout.use-case.js';
import { createRefreshUseCase } from '../application/auth/refresh.use-case.js';
import type { Clock } from '../domain/shared/clock.js';
import type { AppConfig } from '../infrastructure/config/app-config.js';
import type { PrismaClient } from '../infrastructure/generated/prisma/client.js';
import type { RouteServices } from '../presentation/route-services.js';
import { createAuthenticate } from '../presentation/shared/authentication.js';
import { createEventHub } from '../infrastructure/events/event-hub.js';
import { createAuthDependencies } from './auth-composition.js';
import { createDomainServices } from './domain-services.js';
import { createUserServices } from './user-composition.js';

export async function createRouteServices(
  config: AppConfig,
  prisma: PrismaClient,
  clock: Clock,
): Promise<RouteServices> {
  const eventHub = createEventHub();
  const auth = await createAuthDependencies(config, prisma, clock, eventHub);
  return {
    ...createUserServices(auth),
    ...createDomainServices({ unitOfWork: auth.unitOfWork, clock }),
    authenticate: createAuthenticate(auth.accessTokens),
    loginRateLimitPerMinute: config.loginRateLimitPerMinute,
    eventHub,
    heartbeatMilliseconds: config.sseHeartbeatMilliseconds,
    login: createLoginUseCase(auth),
    refresh: createRefreshUseCase(auth),
    logout: createLogoutUseCase(auth),
    listAuditLogs: createListAuditLogsUseCase(auth.unitOfWork),
  };
}
