import { ROLES, type Role } from '@stock/shared';
import { expect, it } from 'vitest';
import { API, bearer, loginAs, send } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

interface RouteCase {
  readonly name: string;
  readonly method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  readonly path: string;
  readonly payload?: object;
  readonly allowed: readonly Role[];
  readonly successStatus: number;
}

const ALL: readonly Role[] = ROLES;
const ADMIN_ONLY: readonly Role[] = ['ADMIN'];
const newUser = {
  email: 'nouveau@test.local',
  displayName: 'Nouveau',
  role: 'AUDITOR',
  password: 'un-mot-de-passe-long-1',
};

const ROUTES: readonly RouteCase[] = [
  {
    name: 'GET /auth/me',
    method: 'GET',
    path: `${API}/auth/me`,
    allowed: ALL,
    successStatus: 200,
  },
  {
    name: 'GET /users',
    method: 'GET',
    path: `${API}/users`,
    allowed: ADMIN_ONLY,
    successStatus: 200,
  },
  {
    name: 'GET /users/:id',
    method: 'GET',
    path: `${API}/users/:id`,
    allowed: ADMIN_ONLY,
    successStatus: 200,
  },
  {
    name: 'POST /users',
    method: 'POST',
    path: `${API}/users`,
    payload: newUser,
    allowed: ADMIN_ONLY,
    successStatus: 201,
  },
  {
    name: 'PATCH /users/:id',
    method: 'PATCH',
    path: `${API}/users/:id`,
    payload: { displayName: 'Modifié' },
    allowed: ADMIN_ONLY,
    successStatus: 200,
  },
  {
    name: 'DELETE /users/:id',
    method: 'DELETE',
    path: `${API}/users/:id`,
    allowed: ADMIN_ONLY,
    successStatus: 204,
  },
  {
    name: 'GET /audit-logs',
    method: 'GET',
    path: `${API}/audit-logs`,
    allowed: ['ADMIN', 'AUDITOR'],
    successStatus: 200,
  },
];

const CASES = ROUTES.flatMap((route) => ROLES.map((role) => ({ route, role })));
const context = useTestApp();

it.each(ROUTES)('renvoie 401 sans jeton : $name', async (route) => {
  const id = (await context().prisma.user.findFirstOrThrow({ where: { role: 'MANAGER' } })).id;
  const response = await send(context().app, {
    method: route.method,
    url: route.path.replace(':id', id),
    payload: route.payload,
  });
  expect(response.statusCode).toBe(401);
});

it.each(CASES)('applique la matrice : $route.name pour $role', async ({ route, role }) => {
  const target = await context().prisma.user.findFirstOrThrow({ where: { role: 'STOREKEEPER' } });
  const session = await loginAs(context().app, role);
  const response = await send(context().app, {
    method: route.method,
    url: route.path.replace(':id', target.id),
    payload: route.payload,
    headers: bearer(session),
  });
  expect(response.statusCode).toBe(route.allowed.includes(role) ? route.successStatus : 403);
});
