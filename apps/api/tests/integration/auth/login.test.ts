import { errorResponseSchema, loginResponseSchema, publicUserSchema } from '@stock/shared';
import { expect, it } from 'vitest';
import { emailOf, TEST_PASSWORD } from '../support/accounts.js';
import { API, bearer, loginAs, postLogin, readJson, REFRESH_COOKIE } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();

it('connecte un utilisateur et pose un cookie de refresh durci', async () => {
  const response = await postLogin(context().app, emailOf('MANAGER'), TEST_PASSWORD);
  const body = loginResponseSchema.parse(readJson(response));
  const cookie = response.cookies.find((item) => item.name === REFRESH_COOKIE);
  expect(response.statusCode).toBe(200);
  expect(body.user.role).toBe('MANAGER');
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Strict', path: `${API}/auth` });
});

it('ne renvoie jamais le hash du mot de passe', async () => {
  const response = await postLogin(context().app, emailOf('ADMIN'), TEST_PASSWORD);
  expect(response.body).not.toContain('passwordHash');
  expect(response.body).not.toContain('argon2');
});

it('renvoie le profil courant avec un jeton valide', async () => {
  const session = await loginAs(context().app, 'AUDITOR');
  const response = await context().app.inject({
    method: 'GET',
    url: `${API}/auth/me`,
    headers: bearer(session),
  });
  expect(publicUserSchema.parse(readJson(response)).email).toBe(emailOf('AUDITOR'));
});

it('donne la même réponse pour un utilisateur inconnu et un mauvais mot de passe', async () => {
  const unknown = await postLogin(context().app, 'inconnu@test.local', TEST_PASSWORD);
  const wrong = await postLogin(context().app, emailOf('ADMIN'), 'mauvais-mot-de-passe');
  expect(unknown.statusCode).toBe(401);
  expect(wrong.statusCode).toBe(401);
  expect(readJson(unknown)).toEqual(readJson(wrong));
  expect(errorResponseSchema.parse(readJson(wrong)).error.code).toBe('INVALID_CREDENTIALS');
});

it('refuse un compte désactivé avec la même réponse générique', async () => {
  await context().prisma.user.updateMany({ data: { isActive: false } });
  const response = await postLogin(context().app, emailOf('ADMIN'), TEST_PASSWORD);
  expect(response.statusCode).toBe(401);
  expect(errorResponseSchema.parse(readJson(response)).error.code).toBe('INVALID_CREDENTIALS');
});

it('rejette un champ inconnu et un e-mail invalide avec le format d erreur unique', async () => {
  const unknownField = await context().app.inject({
    method: 'POST',
    url: `${API}/auth/login`,
    payload: { email: emailOf('ADMIN'), password: TEST_PASSWORD, role: 'ADMIN' },
  });
  const badEmail = await postLogin(context().app, 'pas-un-email', TEST_PASSWORD);
  for (const response of [unknownField, badEmail]) {
    expect(response.statusCode).toBe(400);
    expect(errorResponseSchema.parse(readJson(response)).error.code).toBe('VALIDATION_ERROR');
  }
});
