import type { AuthDependencies } from '../application/auth/auth-dependencies.js';
import type { Clock } from '../domain/shared/clock.js';
import type { AppConfig } from '../infrastructure/config/app-config.js';
import type { EventHub } from '../infrastructure/events/event-hub.js';
import { createPrismaUnitOfWork } from '../infrastructure/database/prisma-unit-of-work.js';
import type { PrismaClient } from '../infrastructure/generated/prisma/client.js';
import { createArgon2PasswordHasher } from '../infrastructure/security/argon2-password-hasher.js';
import { createJwtAccessTokenService } from '../infrastructure/security/jwt-access-token-service.js';
import { createTokenGenerator } from '../infrastructure/security/token-generator.js';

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

export async function createAuthDependencies(
  config: AppConfig,
  prisma: PrismaClient,
  clock: Clock,
  hub: EventHub,
): Promise<AuthDependencies> {
  const passwordHasher = createArgon2PasswordHasher();
  return {
    ...createTokenServices(config, clock),
    unitOfWork: createPrismaUnitOfWork(prisma, hub),
    passwordHasher,
    clock,
    lockout: config.lockout,
    refreshTtlDays: config.refreshTokenTtlDays,
    inactivityMinutes: config.inactivityMinutes,
    dummyPasswordHash: await passwordHasher.hash(TIMING_EQUALIZATION_PASSWORD),
  };
}
