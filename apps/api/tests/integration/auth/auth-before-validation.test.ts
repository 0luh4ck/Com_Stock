import { expect, it } from 'vitest';
import { loginAs } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();
const API = '/api/v1';
const INVALID_BODY = { inconnu: true };

async function post(url: string, payload: object, token?: string) {
  const headers = token ? { authorization: `Bearer ${token}` } : {};
  return context().app.inject({ method: 'POST', url: `${API}${url}`, headers, payload });
}

it('répond 401 avant toute validation du corps quand le jeton est absent', async () => {
  for (const url of ['/products', '/movements/receipts', '/users', '/inventories']) {
    expect((await post(url, INVALID_BODY)).statusCode).toBe(401);
  }
});

it('répond 403 avant toute validation du corps quand le rôle est insuffisant', async () => {
  const auditor = await loginAs(context().app, 'AUDITOR');
  for (const url of ['/products', '/movements/receipts', '/users']) {
    expect((await post(url, INVALID_BODY, auditor.accessToken)).statusCode).toBe(403);
  }
});

it('répond 400 sur un corps invalide quand le rôle est suffisant', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  expect((await post('/products', INVALID_BODY, admin.accessToken)).statusCode).toBe(400);
});
