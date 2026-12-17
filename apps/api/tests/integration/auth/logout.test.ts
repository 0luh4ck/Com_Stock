import { expect, it } from 'vitest';
import { API, loginAs, postRefresh, REFRESH_COOKIE } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();

it('révoque la session et efface le cookie', async () => {
  const session = await loginAs(context().app, 'ADMIN');
  const response = await context().app.inject({
    method: 'POST',
    url: `${API}/auth/logout`,
    cookies: { [REFRESH_COOKIE]: session.refreshCookie },
  });
  const afterLogout = await postRefresh(context().app, session.refreshCookie);
  expect(response.statusCode).toBe(204);
  expect(afterLogout.statusCode).toBe(401);
});

it('reste idempotent sans cookie', async () => {
  const response = await context().app.inject({ method: 'POST', url: `${API}/auth/logout` });
  expect(response.statusCode).toBe(204);
});

it('journalise la déconnexion', async () => {
  const session = await loginAs(context().app, 'ADMIN');
  await context().app.inject({
    method: 'POST',
    url: `${API}/auth/logout`,
    cookies: { [REFRESH_COOKIE]: session.refreshCookie },
  });
  expect(await context().prisma.auditLog.count({ where: { action: 'LOGOUT' } })).toBe(1);
});
