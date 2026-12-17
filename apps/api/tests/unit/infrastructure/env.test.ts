import { randomBytes } from 'node:crypto';
import { expect, it } from 'vitest';
import { ConfigError, loadConfig } from '../../../src/infrastructure/config/env.js';

const accessSecret = randomBytes(32).toString('hex');
const valid = {
  DATABASE_URL: 'postgresql://utilisateur@127.0.0.1:5432/base',
  JWT_ACCESS_SECRET: accessSecret,
  JWT_REFRESH_SECRET: randomBytes(32).toString('hex'),
  WEB_ORIGIN: 'http://localhost:5173/',
};

it('applique les valeurs par défaut du cahier des charges', () => {
  const config = loadConfig(valid);
  expect(config).toMatchObject({ port: 3000, accessTokenTtlSeconds: 900, refreshTokenTtlDays: 7 });
  expect(config).toMatchObject({
    inactivityMinutes: 30,
    lockout: { maxFailures: 5, lockMinutes: 15 },
  });
  expect(config.webOrigin).toBe('http://localhost:5173');
});

it('refuse un secret de moins de 32 caractères sans le divulguer', () => {
  const shortSecret = 'trop-court';
  const attempt = () => loadConfig({ ...valid, JWT_ACCESS_SECRET: shortSecret });
  expect(attempt).toThrow(ConfigError);
  expect(attempt).toThrow(/JWT_ACCESS_SECRET/);
  expect(attempt).not.toThrow(new RegExp(shortSecret));
});

it('refuse une variable manquante ou une origine invalide', () => {
  expect(() => loadConfig({ ...valid, DATABASE_URL: undefined })).toThrow(/DATABASE_URL/);
  expect(() => loadConfig({ ...valid, WEB_ORIGIN: 'pas-une-url' })).toThrow(/WEB_ORIGIN/);
});
