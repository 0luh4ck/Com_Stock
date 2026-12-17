import type { UnitOfWork } from '../../domain/shared/unit-of-work.js';
import { Prisma, type PrismaClient } from '../generated/prisma/client.js';
import { createAuditRepository } from './audit/audit.repository.js';
import { createRefreshTokenRepository } from './auth/refresh-token.repository.js';
import { createUserRepository } from './users/user.repository.js';

const TRANSACTION_TIMEOUT_MILLISECONDS = 10_000;

export function createPrismaUnitOfWork(prisma: PrismaClient): UnitOfWork {
  return {
    run: (work) =>
      prisma.$transaction(
        (tx) =>
          work({
            users: createUserRepository(tx),
            refreshTokens: createRefreshTokenRepository(tx),
            audit: createAuditRepository(tx),
          }),
        {
          isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
          timeout: TRANSACTION_TIMEOUT_MILLISECONDS,
        },
      ),
  };
}
