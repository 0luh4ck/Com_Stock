import { auditLogSchema, paginatedSchema } from '@stock/shared';
import { expect, it } from 'vitest';
import { emailOf, TEST_PASSWORD } from '../support/accounts.js';
import { API, bearer, loginAs, postLogin, readJson } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();
const auditPage = paginatedSchema(auditLogSchema);

it('journalise connexions réussies et échouées sans mot de passe', async () => {
  await postLogin(context().app, 'inconnu@test.local', 'mauvais-mot-de-passe');
  await postLogin(context().app, emailOf('ADMIN'), TEST_PASSWORD);
  const rows = await context().prisma.auditLog.findMany();
  const serialized = JSON.stringify(rows);
  expect(rows.map((row) => row.action).sort()).toEqual(['LOGIN_FAILED', 'LOGIN_SUCCESS']);
  expect(serialized).not.toContain(TEST_PASSWORD);
  expect(serialized).not.toContain('mauvais-mot-de-passe');
});

it('consigne l auteur, l adresse et l état avant / après d une modification', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  const target = await context().prisma.user.findFirstOrThrow({ where: { role: 'MANAGER' } });
  await context().app.inject({
    method: 'PATCH',
    url: `${API}/users/${target.id}`,
    headers: bearer(admin),
    payload: { displayName: 'Autre' },
  });
  const entry = await context().prisma.auditLog.findFirstOrThrow({
    where: { action: 'USER_UPDATED' },
  });
  expect(entry.actorId).not.toBeNull();
  expect(entry.ipAddress).not.toBeNull();
  expect(entry).toMatchObject({
    entityId: target.id,
    before: { displayName: 'MANAGER' },
    after: { displayName: 'Autre' },
  });
});

it('expose le journal à l auditeur, le plus récent en premier, filtrable', async () => {
  await postLogin(context().app, 'inconnu@test.local', 'x');
  const auditor = await loginAs(context().app, 'AUDITOR');
  const response = await context().app.inject({
    method: 'GET',
    url: `${API}/audit-logs?action=LOGIN_FAILED`,
    headers: bearer(auditor),
  });
  const page = auditPage.parse(readJson(response));
  expect(page.total).toBe(1);
  expect(page.items[0]?.action).toBe('LOGIN_FAILED');
});

it('traite une injection SQL dans un filtre comme une simple valeur', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  const filter = encodeURIComponent("' OR '1'='1'; DROP TABLE users; --");
  const response = await context().app.inject({
    method: 'GET',
    url: `${API}/audit-logs?entityType=${filter}`,
    headers: bearer(admin),
  });
  expect(auditPage.parse(readJson(response)).total).toBe(0);
  expect(await context().prisma.user.count()).toBe(4);
});

it('ne propose aucune route de modification du journal', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  for (const method of ['PUT', 'PATCH', 'DELETE', 'POST'] as const) {
    const response = await context().app.inject({
      method,
      url: `${API}/audit-logs`,
      headers: bearer(admin),
    });
    expect(response.statusCode).toBe(404);
  }
});
