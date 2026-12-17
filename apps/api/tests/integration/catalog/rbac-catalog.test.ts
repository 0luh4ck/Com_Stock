import { ROLES, type Role } from '@stock/shared';
import { expect, it } from 'vitest';
import { loginAs } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';
import { callApi, type Method } from './catalog-client.js';

const context = useTestApp();
const ID = '00000000-0000-4000-8000-000000000000';
const ALL: readonly Role[] = ROLES;
const WRITERS: readonly Role[] = ['ADMIN', 'MANAGER'];
const ADMIN: readonly Role[] = ['ADMIN'];

interface Row {
  readonly method: Method;
  readonly url: string;
  readonly payload?: object;
  readonly allowed: readonly Role[];
}

const ROWS: readonly Row[] = [
  { method: 'GET', url: '/products', allowed: ALL },
  {
    method: 'POST',
    url: '/products',
    payload: { sku: 'S', name: 'N', baseUnitId: ID },
    allowed: WRITERS,
  },
  { method: 'PATCH', url: `/products/${ID}`, payload: { name: 'N' }, allowed: WRITERS },
  { method: 'DELETE', url: `/products/${ID}`, allowed: WRITERS },
  {
    method: 'PUT',
    url: `/products/${ID}/components`,
    payload: { components: [] },
    allowed: WRITERS,
  },
  { method: 'PUT', url: `/products/${ID}/units`, payload: { units: [] }, allowed: WRITERS },
  { method: 'GET', url: '/units', allowed: ALL },
  { method: 'POST', url: '/units', payload: { code: 'U', name: 'U' }, allowed: WRITERS },
  { method: 'GET', url: '/parties', allowed: ALL },
  {
    method: 'POST',
    url: '/parties',
    payload: { code: 'T', name: 'T', type: 'SUPPLIER' },
    allowed: WRITERS,
  },
  { method: 'GET', url: '/warehouses', allowed: ALL },
  { method: 'POST', url: '/warehouses', payload: { code: 'W', name: 'W' }, allowed: WRITERS },
  { method: 'GET', url: '/locations', allowed: ALL },
  { method: 'DELETE', url: `/locations/${ID}`, allowed: WRITERS },
  { method: 'GET', url: '/currencies', allowed: ALL },
  {
    method: 'POST',
    url: '/currencies',
    payload: { code: 'ZZZ', name: 'Z', decimals: 2 },
    allowed: ADMIN,
  },
  { method: 'GET', url: '/exchange-rates', allowed: ALL },
  {
    method: 'POST',
    url: '/exchange-rates',
    payload: { currencyCode: 'ZZZ', rate: '1' },
    allowed: WRITERS,
  },
  { method: 'GET', url: '/settings', allowed: ALL },
  { method: 'PUT', url: '/settings/vat.rates', payload: { value: '0,18' }, allowed: ADMIN },
];

it.each(ROWS)('RBAC $method $url', async (row) => {
  for (const role of ROLES) {
    const session = await loginAs(context().app, role);
    const result = await callApi(context(), session, row.method, row.url, row.payload);
    expect(result.status === 403, `${role} ${row.method} ${row.url} -> ${result.status}`).toBe(
      !row.allowed.includes(role),
    );
  }
});

it('refuse chaque route sans jeton (401)', async () => {
  for (const row of ROWS) {
    const response = await context().app.inject({
      method: row.method,
      url: `/api/v1${row.url}`,
      ...(row.payload ? { payload: row.payload } : {}),
    });
    expect(response.statusCode, row.url).toBe(401);
  }
});
