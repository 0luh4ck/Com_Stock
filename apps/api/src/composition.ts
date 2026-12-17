import { createListAuditLogsUseCase } from './application/audit/list-audit-logs.use-case.js';
import type { AuthDependencies } from './application/auth/auth-dependencies.js';
import { createLoginUseCase } from './application/auth/login.use-case.js';
import { createLogoutUseCase } from './application/auth/logout.use-case.js';
import { createRefreshUseCase } from './application/auth/refresh.use-case.js';
import { createCreateUserUseCase } from './application/users/create-user.use-case.js';
import { createDeleteUserUseCase } from './application/users/delete-user.use-case.js';
import {
  createGetUserUseCase,
  createListUsersUseCase,
} from './application/users/read-users.use-case.js';
import { createUpdateUserUseCase } from './application/users/update-user.use-case.js';
import type { Clock } from './domain/shared/clock.js';
import type { AppConfig } from './infrastructure/config/app-config.js';
import { createPrismaUnitOfWork } from './infrastructure/database/prisma-unit-of-work.js';
import type { PrismaClient } from './infrastructure/generated/prisma/client.js';
import { createArgon2PasswordHasher } from './infrastructure/security/argon2-password-hasher.js';
import { createJwtAccessTokenService } from './infrastructure/security/jwt-access-token-service.js';
import { createTokenGenerator } from './infrastructure/security/token-generator.js';
import type { RouteServices } from './presentation/route-services.js';
import { createAuthenticate } from './presentation/shared/authentication.js';

const TIMING_EQUALIZATION_PASSWORD = 'mot-de-passe-factice-pour-egaliser-les-temps';

function createTokenServices(config: AppConfig, clock: Clock) {
  const ttlSeconds = config.accessTokenTtlSeconds;
  return {
    accessTokens: createJwtAccessTokenService({
      secret: config.jwtAccessSecret,
      ttlSeconds,
      clock,
    }),
    tokenGenerator: createTokenGenerator(config.jwtRefreshSecret),
  };
}

async function createAuthDependencies(
  config: AppConfig,
  prisma: PrismaClient,
  clock: Clock,
): Promise<AuthDependencies> {
  const passwordHasher = createArgon2PasswordHasher();
  return {
    ...createTokenServices(config, clock),
    unitOfWork: createPrismaUnitOfWork(prisma),
    passwordHasher,
    clock,
    lockout: config.lockout,
    refreshTtlDays: config.refreshTokenTtlDays,
    inactivityMinutes: config.inactivityMinutes,
    dummyPasswordHash: await passwordHasher.hash(TIMING_EQUALIZATION_PASSWORD),
  };
}

function createUserServices(auth: AuthDependencies) {
  const users = {
    unitOfWork: auth.unitOfWork,
    passwordHasher: auth.passwordHasher,
    clock: auth.clock,
  };
  return {
    getUser: createGetUserUseCase(auth.unitOfWork),
    listUsers: createListUsersUseCase(auth.unitOfWork),
    createUser: createCreateUserUseCase(users),
    updateUser: createUpdateUserUseCase(users),
    deleteUser: createDeleteUserUseCase(users),
  };
}

export async function createRouteServices(
  config: AppConfig,
  prisma: PrismaClient,
  clock: Clock,
): Promise<RouteServices> {
  const auth = await createAuthDependencies(config, prisma, clock);
  return {
    ...createUserServices(auth),
    authenticate: createAuthenticate(auth.accessTokens),
    loginRateLimitPerMinute: config.loginRateLimitPerMinute,
    login: createLoginUseCase(auth),
    refresh: createRefreshUseCase(auth),
    logout: createLogoutUseCase(auth),
    listAuditLogs: createListAuditLogsUseCase(auth.unitOfWork),
  };
}
