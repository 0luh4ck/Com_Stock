import { ROLES, type Role } from '@stock/shared';
import { expect, it } from 'vitest';
import { callApi } from '../catalog/catalog-client.js';
import { loginAs } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();
const ID = '00000000-0000-4000-8000-000000000000';
const EDITORS: readonly Role[] = ['ADMIN', 'MANAGER'];
const COUNTERS: readonly Role[] = ['ADMIN', 'MANAGER', 'STOREKEEPER'];
const count = { counts: [{ productId: ID, locationId: ID, quantity: '1' }] };

const ROWS = [
  ['POST', '/inventories', { warehouseId: ID }, EDITORS],
  ['POST', `/inventories/${ID}/start`, undefined, EDITORS],
  ['PUT', `/inventories/${ID}/counts`, count, COUNTERS],
  ['POST', `/inventories/${ID}/validate`, undefined, EDITORS],
] as const;

it.each(ROWS)('RBAC %s %s', async (method, url, payload, allowed) => {
  for (const role of ROLES) {
    const session = await loginAs(context().app, role);
    const result = await callApi(context(), session, method, url, payload);
    expect(result.status === 403, `${role} -> ${result.status}`).toBe(!allowed.includes(role));
  }
});

it('la lecture est ouverte à tous les rôles, 401 sans jeton', async () => {
  for (const role of ROLES) {
    const session = await loginAs(context().app, role);
    expect((await callApi(context(), session, 'GET', '/inventories')).status).toBe(200);
  }
  const anonymous = await context().app.inject({ method: 'GET', url: '/api/v1/inventories' });
  expect(anonymous.statusCode).toBe(401);
});
