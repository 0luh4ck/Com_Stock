import { errorResponseSchema } from '@stock/shared';
import { expect, it } from 'vitest';
import { emailOf, TEST_PASSWORD } from '../support/accounts.js';
import { API, postLogin, readJson } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();

it('refuse une mutation venant d une origine inconnue', async () => {
  const response = await postLogin(context().app, emailOf('ADMIN'), TEST_PASSWORD, {
    origin: 'https://evil.example',
  });
  expect(response.statusCode).toBe(403);
  expect(errorResponseSchema.parse(readJson(response)).error.code).toBe('FORBIDDEN_ORIGIN');
});

it('accepte l origine du frontend', async () => {
  const response = await postLogin(context().app, emailOf('ADMIN'), TEST_PASSWORD, {
    origin: 'http://localhost:5173',
  });
  expect(response.statusCode).toBe(200);
});

it('ne contrôle pas l origine des lectures', async () => {
  const response = await context().app.inject({
    method: 'GET',
    url: `${API}/auth/me`,
    headers: { origin: 'https://evil.example' },
  });
  expect(response.statusCode).toBe(401);
});

it('envoie une politique CSP stricte et masque la technologie', async () => {
  const response = await context().app.inject({ method: 'GET', url: `${API}/auth/me` });
  expect(String(response.headers['content-security-policy'])).toContain("default-src 'self'");
  expect(response.headers['x-powered-by']).toBeUndefined();
  expect(response.headers['x-content-type-options']).toBe('nosniff');
});
