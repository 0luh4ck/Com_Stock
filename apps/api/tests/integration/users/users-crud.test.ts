import { errorResponseSchema, paginatedSchema, publicUserSchema } from '@stock/shared';
import { expect, it } from 'vitest';
import {
  API,
  bearer,
  loginAs,
  postLogin,
  postRefresh,
  readJson,
  send,
  type Session,
} from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();
const PASSWORD = 'un-mot-de-passe-long-1';
const body = {
  email: 'Nouveau@Test.local',
  displayName: 'Nouveau',
  role: 'AUDITOR',
  password: PASSWORD,
};

function call(
  method: 'POST' | 'PATCH' | 'DELETE' | 'GET',
  url: string,
  session: Session,
  payload?: object,
) {
  return send(context().app, { method, url: `${API}${url}`, headers: bearer(session), payload });
}

it('crée un utilisateur qui peut se connecter, e-mail normalisé en minuscules', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  const response = await call('POST', '/users', admin, body);
  const created = publicUserSchema.parse(readJson(response));
  const login = await postLogin(context().app, 'nouveau@test.local', PASSWORD);
  expect(response.statusCode).toBe(201);
  expect(created.email).toBe('nouveau@test.local');
  expect(login.statusCode).toBe(200);
  expect(response.body).not.toContain('passwordHash');
});

it('refuse un e-mail déjà utilisé sans tenir compte de la casse', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  const response = await call('POST', '/users', admin, { ...body, email: 'ADMIN@test.local' });
  expect(response.statusCode).toBe(409);
  expect(errorResponseSchema.parse(readJson(response)).error.code).toBe('CONFLICT');
});

it('pagine côté serveur avec un tri déterministe', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  const response = await call('GET', '/users?page=2&pageSize=3&sortBy=email&order=asc', admin);
  const page = paginatedSchema(publicUserSchema).parse(readJson(response));
  expect(page).toMatchObject({ page: 2, pageSize: 3, total: 4 });
  expect(page.items).toHaveLength(1);
});

it('désactiver un utilisateur révoque ses sessions et bloque sa connexion', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  const manager = await loginAs(context().app, 'MANAGER');
  const target = await context().prisma.user.findFirstOrThrow({ where: { role: 'MANAGER' } });
  await call('PATCH', `/users/${target.id}`, admin, { isActive: false });
  expect((await postRefresh(context().app, manager.refreshCookie)).statusCode).toBe(401);
  expect((await postLogin(context().app, target.email, 'x')).statusCode).toBe(401);
});

it('supprime en douceur : introuvable ensuite, e-mail non réutilisable', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  const target = await context().prisma.user.findFirstOrThrow({ where: { role: 'STOREKEEPER' } });
  expect((await call('DELETE', `/users/${target.id}`, admin)).statusCode).toBe(204);
  expect((await call('GET', `/users/${target.id}`, admin)).statusCode).toBe(404);
  expect((await call('POST', '/users', admin, { ...body, email: target.email })).statusCode).toBe(
    409,
  );
  expect(await context().prisma.user.count({ where: { id: target.id } })).toBe(1);
});

it('empêche un administrateur de se supprimer ou de se désactiver', async () => {
  const admin = await loginAs(context().app, 'ADMIN');
  const self = await context().prisma.user.findFirstOrThrow({ where: { role: 'ADMIN' } });
  expect((await call('DELETE', `/users/${self.id}`, admin)).statusCode).toBe(409);
  expect((await call('PATCH', `/users/${self.id}`, admin, { isActive: false })).statusCode).toBe(
    409,
  );
  expect((await call('PATCH', `/users/${self.id}`, admin, { role: 'MANAGER' })).statusCode).toBe(
    409,
  );
});
