import { errorResponseSchema } from '@stock/shared';
import { expect, it } from 'vitest';
import { API, bearer, loginAs, readJson } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();
const valid = {
  email: 'nouveau@test.local',
  displayName: 'Nouveau',
  role: 'AUDITOR',
  password: 'un-mot-de-passe-long-1',
};

const INVALID_CREATIONS: ReadonlyArray<readonly [string, object]> = [
  ['mot de passe trop court', { ...valid, password: 'court' }],
  ['champ inconnu (mass assignment)', { ...valid, deletedAt: '2020-01-01T00:00:00Z' }],
  ['rôle inconnu', { ...valid, role: 'SUPERADMIN' }],
  ['e-mail invalide', { ...valid, email: 'pas-un-email' }],
  ['nom vide', { ...valid, displayName: '   ' }],
];

it.each(INVALID_CREATIONS)('rejette la création : %s', async (_name, payload) => {
  const admin = await loginAs(context().app, 'ADMIN');
  const response = await context().app.inject({
    method: 'POST',
    url: `${API}/users`,
    headers: bearer(admin),
    payload,
  });
  expect(response.statusCode).toBe(400);
  expect(errorResponseSchema.parse(readJson(response)).error.code).toBe('VALIDATION_ERROR');
});

it.each([
  '/users?pageSize=101',
  '/users?page=0',
  '/users?sortBy=passwordHash',
  '/users?role=ROOT',
  '/users/pas-un-uuid',
])('rejette la requête %s', async (url) => {
  const admin = await loginAs(context().app, 'ADMIN');
  const response = await context().app.inject({
    method: 'GET',
    url: `${API}${url}`,
    headers: bearer(admin),
  });
  expect(response.statusCode).toBe(400);
});

it('rejette une modification vide', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  const target = await context().prisma.user.findFirstOrThrow({ where: { role: 'MANAGER' } });
  const response = await context().app.inject({
    method: 'PATCH',
    url: `${API}/users/${target.id}`,
    headers: bearer(admin),
    payload: {},
  });
  expect(response.statusCode).toBe(400);
});
