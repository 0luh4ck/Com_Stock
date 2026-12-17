import { ROLES } from '@stock/shared';
import { expect, it } from 'vitest';
import { callApi } from '../catalog/catalog-client.js';
import { loginAs } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();

it('la liste des alertes est ouverte à tous les rôles, 401 sans jeton', async () => {
  for (const role of ROLES) {
    const session = await loginAs(context().app, role);
    expect((await callApi(context(), session, 'GET', '/alerts')).status).toBe(200);
  }
  const anonymous = await context().app.inject({ method: 'GET', url: '/api/v1/alerts' });
  expect(anonymous.statusCode).toBe(401);
});

it('le flux d’événements exige un jeton (401)', async () => {
  const anonymous = await context().app.inject({ method: 'GET', url: '/api/v1/events' });
  expect(anonymous.statusCode).toBe(401);
});

it('refuse un paramètre de filtre inconnu (400)', async () => {
  const session = await loginAs(context().app, 'AUDITOR');
  expect((await callApi(context(), session, 'GET', '/alerts?status=AUTRE')).status).toBe(400);
});
