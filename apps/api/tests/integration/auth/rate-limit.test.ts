import { errorResponseSchema } from '@stock/shared';
import { expect, it } from 'vitest';
import { postLogin, readJson } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp({ LOGIN_RATE_LIMIT_PER_MINUTE: '10' });

it('limite la connexion à 10 requêtes par minute et par adresse', async () => {
  const statuses: number[] = [];
  for (let attempt = 0; attempt < 11; attempt += 1) {
    statuses.push((await postLogin(context().app, 'inconnu@test.local', 'x')).statusCode);
  }
  const limited = await postLogin(context().app, 'inconnu@test.local', 'x');
  expect(statuses.slice(0, 10).every((status) => status === 401)).toBe(true);
  expect(statuses[10]).toBe(429);
  expect(errorResponseSchema.parse(readJson(limited)).error.code).toBe('RATE_LIMITED');
});
