import type { RefreshTokenRecord } from './auth-ports.js';

export type RefreshDecision = 'ROTATE' | 'REUSED' | 'EXPIRED' | 'INACTIVE';

const MINUTE_IN_MILLISECONDS = 60_000;

export function classifyRefreshToken(
  token: RefreshTokenRecord,
  now: Date,
  inactivityMinutes: number,
): RefreshDecision {
  if (token.rotatedAt !== null || token.revokedAt !== null) return 'REUSED';
  if (token.expiresAt.getTime() <= now.getTime()) return 'EXPIRED';
  const idleMilliseconds = now.getTime() - token.createdAt.getTime();
  return idleMilliseconds > inactivityMinutes * MINUTE_IN_MILLISECONDS ? 'INACTIVE' : 'ROTATE';
}
