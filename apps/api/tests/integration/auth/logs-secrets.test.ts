import { expect, it } from 'vitest';
import { emailOf, TEST_PASSWORD } from '../support/accounts.js';
import { API, bearer, loginAs, postLogin, postRefresh } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();

it('n écrit aucun secret dans les logs', async () => {
  await postLogin(context().app, emailOf('ADMIN'), 'mauvais-mot-de-passe');
  const session = await loginAs(context().app, 'ADMIN');
  await context().app.inject({ method: 'GET', url: `${API}/auth/me`, headers: bearer(session) });
  const refreshed = await postRefresh(context().app, session.refreshCookie);
  const output = context().logs.join('');
  const forbidden = [
    TEST_PASSWORD,
    'mauvais-mot-de-passe',
    session.accessToken,
    session.refreshCookie,
    ...context().secrets,
  ];
  expect(output.length).toBeGreaterThan(0);
  expect(refreshed.statusCode).toBe(200);
  for (const secret of forbidden) expect(output).not.toContain(secret);
  expect(output).not.toContain('argon2');
});
