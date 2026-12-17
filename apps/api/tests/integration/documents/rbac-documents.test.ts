import { ROLES, type Role } from '@stock/shared';
import { expect, it } from 'vitest';
import { loginAs } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';
import { download } from './support/read-documents.js';

const context = useTestApp();
const ID = '00000000-0000-4000-8000-000000000000';
const REPORT_ROLES: readonly Role[] = ['ADMIN', 'MANAGER', 'AUDITOR'];

it('les rapports sont refusés au magasinier (403) et ouverts aux autres rôles', async () => {
  for (const role of ROLES) {
    const session = await loginAs(context().app, role);
    const result = await download(context(), session, '/documents/valuation');
    expect(result.status === 403, `${role} -> ${result.status}`).toBe(!REPORT_ROLES.includes(role));
  }
});

it('les bons et étiquettes sont accessibles à tous les rôles (404 si inconnu), 401 sans jeton', async () => {
  for (const role of ROLES) {
    const session = await loginAs(context().app, role);
    expect((await download(context(), session, '/documents/receipt-notes/x')).status).toBe(404);
    expect((await download(context(), session, `/labels/products/${ID}`)).status).toBe(404);
  }
  const anonymous = await context().app.inject({
    method: 'GET',
    url: '/api/v1/documents/valuation',
  });
  expect(anonymous.statusCode).toBe(401);
});
