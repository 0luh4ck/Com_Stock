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
  '/api/v1/units',
  '/api/v1/units/{id}',
  '/api/v1/parties',
  '/api/v1/parties/{id}',
  '/api/v1/products',
  '/api/v1/products/{id}',
  '/api/v1/products/{id}/units',
  '/api/v1/products/{id}/components',
  '/api/v1/warehouses',
  '/api/v1/warehouses/{id}',
  '/api/v1/locations',
  '/api/v1/locations/{id}',
  '/api/v1/currencies',
  '/api/v1/currencies/{code}',
  '/api/v1/exchange-rates',
  '/api/v1/exchange-rates/effective',
  '/api/v1/settings',
  '/api/v1/settings/{key}',
  '/api/v1/movements',
  '/api/v1/movements/receipts',
  '/api/v1/movements/issues',
  '/api/v1/movements/transfers',
  '/api/v1/movements/supplier-returns',
  '/api/v1/movements/customer-returns',
  '/api/v1/movements/kit-issues',
  '/api/v1/stock-levels',
  '/api/v1/periods',
  '/api/v1/periods/close',
  '/api/v1/periods/close-year',
  '/api/v1/inventories',
  '/api/v1/inventories/{id}',
  '/api/v1/inventories/{id}/lines',
  '/api/v1/inventories/{id}/start',
  '/api/v1/inventories/{id}/counts',
  '/api/v1/inventories/{id}/validate',
  '/api/v1/purchase-orders',
  '/api/v1/purchase-orders/{id}',
  '/api/v1/purchase-orders/{id}/order',
  '/api/v1/purchase-orders/{id}/cancel',
  '/api/v1/purchase-orders/{id}/receive',
  '/api/v1/alerts',
  '/api/v1/events',
  '/api/v1/dashboard',
  '/api/v1/imports/products',
  '/api/v1/documents/receipt-notes/{groupReference}',
  '/api/v1/documents/delivery-notes/{groupReference}',
  '/api/v1/documents/inventory-reports/{id}',
  '/api/v1/documents/valuation',
  '/api/v1/labels/products/{id}',
  '/api/v1/labels/locations/{id}',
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
