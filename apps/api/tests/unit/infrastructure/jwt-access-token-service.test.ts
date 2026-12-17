import { randomBytes } from 'node:crypto';
import { expect, it } from 'vitest';
import { createJwtAccessTokenService } from '../../../src/infrastructure/security/jwt-access-token-service.js';

const secret = randomBytes(32).toString('hex');
const userId = '0199d3c0-0000-7000-8000-000000000001';
let current = Date.now();
const clock = { now: () => new Date(current) };
const service = createJwtAccessTokenService({ secret, ttlSeconds: 900, clock });

it('émet un jeton vérifiable qui porte l identifiant et le rôle', async () => {
  const issued = await service.issue({ userId, role: 'MANAGER' });
  expect(issued.expiresInSeconds).toBe(900);
  expect(await service.verify(issued.token)).toEqual({ userId, role: 'MANAGER' });
});

it('refuse un jeton altéré, vide ou signé avec un autre secret', async () => {
  const issued = await service.issue({ userId, role: 'ADMIN' });
  const other = createJwtAccessTokenService({
    secret: randomBytes(32).toString('hex'),
    ttlSeconds: 900,
    clock,
  });
  expect(await service.verify(`${issued.token}a`)).toBeNull();
  expect(await service.verify('')).toBeNull();
  expect(await other.verify(issued.token)).toBeNull();
});

it('refuse un jeton expiré', async () => {
  const issued = await service.issue({ userId, role: 'AUDITOR' });
  current += 901_000;
  expect(await service.verify(issued.token)).toBeNull();
});
