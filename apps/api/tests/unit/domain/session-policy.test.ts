import { expect, it } from 'vitest';
import type { RefreshTokenRecord } from '../../../src/domain/auth/auth-ports.js';
import { classifyRefreshToken } from '../../../src/domain/auth/session-policy.js';

const now = new Date('2026-01-01T12:00:00Z');
const minutesAgo = (minutes: number): Date => new Date(now.getTime() - minutes * 60_000);

function token(overrides: Partial<RefreshTokenRecord> = {}): RefreshTokenRecord {
  return {
    id: 'id',
    userId: 'user',
    familyId: 'family',
    expiresAt: new Date('2026-01-08T12:00:00Z'),
    rotatedAt: null,
    revokedAt: null,
    createdAt: minutesAgo(5),
    ...overrides,
  };
}

it('autorise la rotation d un jeton récent', () => {
  expect(classifyRefreshToken(token(), now, 30)).toBe('ROTATE');
});

it('détecte la réutilisation d un jeton déjà tourné ou révoqué', () => {
  expect(classifyRefreshToken(token({ rotatedAt: minutesAgo(1) }), now, 30)).toBe('REUSED');
  expect(classifyRefreshToken(token({ revokedAt: minutesAgo(1) }), now, 30)).toBe('REUSED');
});

it('refuse un jeton expiré, y compris à la seconde exacte', () => {
  expect(classifyRefreshToken(token({ expiresAt: now }), now, 30)).toBe('EXPIRED');
});

it('applique la limite d inactivité de 30 minutes', () => {
  expect(classifyRefreshToken(token({ createdAt: minutesAgo(30) }), now, 30)).toBe('ROTATE');
  expect(classifyRefreshToken(token({ createdAt: minutesAgo(31) }), now, 30)).toBe('INACTIVE');
});
