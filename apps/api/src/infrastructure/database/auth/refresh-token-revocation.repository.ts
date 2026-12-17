import type { DatabaseClient } from '../database-client.js';

export function createRefreshTokenRevocations(db: DatabaseClient) {
  return {
    revokeFamily: async (familyId: string, at: Date) => {
      await db.refreshToken.updateMany({
        where: { familyId, revokedAt: null },
        data: { revokedAt: at },
      });
    },
    revokeAllForUser: async (userId: string, at: Date) => {
      await db.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: at },
      });
    },
  };
}
