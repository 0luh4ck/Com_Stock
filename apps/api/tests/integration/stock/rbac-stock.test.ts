import { ROLES, type Role } from '@stock/shared';
import { expect, it } from 'vitest';
import { callApi } from '../catalog/catalog-client.js';
import { loginAs } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();
const ID = '00000000-0000-4000-8000-000000000000';
const MOVERS: readonly Role[] = ['ADMIN', 'MANAGER', 'STOREKEEPER'];
const body = { productId: ID, locationId: ID, quantity: '1', unitCost: '1' };

const WRITES = [
  ['/movements/receipts', body],
  ['/movements/issues', { productId: ID, locationId: ID, quantity: '1' }],
  ['/movements/transfers', { productId: ID, fromLocationId: ID, toLocationId: ID, quantity: '1' }],
  ['/movements/supplier-returns', { productId: ID, locationId: ID, quantity: '1', partyId: ID }],
  ['/movements/customer-returns', { productId: ID, locationId: ID, quantity: '1', partyId: ID }],
  ['/movements/kit-issues', { kitId: ID, locationId: ID, quantity: '1' }],
] as const;

it.each(WRITES)('RBAC POST %s : réservé à ADMIN, MANAGER et STOREKEEPER', async (url, payload) => {
  for (const role of ROLES) {
    const session = await loginAs(context().app, role);
    const result = await callApi(context(), session, 'POST', url, payload);
    expect(result.status === 403, `${role} ${url} -> ${result.status}`).toBe(
      !MOVERS.includes(role),
    );
  }
});

it('la lecture des mouvements et des niveaux est ouverte à tous les rôles, 401 sans jeton', async () => {
  for (const role of ROLES) {
    const session = await loginAs(context().app, role);
    expect((await callApi(context(), session, 'GET', '/movements')).status).toBe(200);
    expect((await callApi(context(), session, 'GET', '/stock-levels')).status).toBe(200);
  }
  const anonymous = await context().app.inject({ method: 'GET', url: '/api/v1/movements' });
  expect(anonymous.statusCode).toBe(401);
});
