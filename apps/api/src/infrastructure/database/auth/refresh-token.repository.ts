import type { NewRefreshToken, RefreshTokenRepository } from '../../../domain/auth/auth-ports.js';
import type { DatabaseClient } from '../database-client.js';
import { createRefreshTokenRevocations } from './refresh-token-revocation.repository.js';

export function createRefreshTokenRepository(db: DatabaseClient): RefreshTokenRepository {
  return {
    ...createRefreshTokenRevocations(db),
    create: async (data: NewRefreshToken) => {
      await db.refreshToken.create({ data });
    },
    findByHash: (tokenHash: string) => db.refreshToken.findUnique({ where: { tokenHash } }),
    markRotated: async (id: string, at: Date) => {
      await db.refreshToken.update({ where: { id }, data: { rotatedAt: at } });
    },
  };
}
