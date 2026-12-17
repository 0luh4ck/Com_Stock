import { errorResponseSchema } from '@stock/shared';
import { expect, it } from 'vitest';
import { z } from 'zod';
import { readJson } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();
const openApiSchema = z.object({ paths: z.record(z.string(), z.unknown()) });

const DOCUMENTED_PATHS = [
  '/api/v1/auth/login',
  '/api/v1/auth/refresh',
  '/api/v1/auth/logout',
  '/api/v1/auth/me',
  '/api/v1/users',
  '/api/v1/users/{id}',
  '/api/v1/audit-logs',
];

it('documente dans Swagger exactement les routes enregistrées', async () => {
  const response = await context().app.inject({ method: 'GET', url: '/api/docs/json' });
  const spec = openApiSchema.parse(readJson(response));
  const paths = Object.keys(spec.paths);
  expect(response.statusCode).toBe(200);
  expect([...paths].sort()).toEqual([...DOCUMENTED_PATHS].sort());
});

it('sert l interface Swagger', async () => {
  const response = await context().app.inject({ method: 'GET', url: '/api/docs/' });
  expect(response.statusCode).toBe(200);
  expect(response.headers['content-type']).toContain('text/html');
});

it('répond 404 au format unique, sans détail technique', async () => {
  const response = await context().app.inject({ method: 'GET', url: '/api/v1/inexistant' });
  const body = errorResponseSchema.parse(readJson(response));
  expect(response.statusCode).toBe(404);
  expect(body.error.code).toBe('NOT_FOUND');
  expect(response.body).not.toContain('stack');
});

it('répond 400 au format unique pour un JSON invalide', async () => {
  const response = await context().app.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    headers: { 'content-type': 'application/json' },
    payload: '{"email":',
  });
  expect(response.statusCode).toBe(400);
  expect(errorResponseSchema.parse(readJson(response)).error.code).toBe('VALIDATION_ERROR');
});
