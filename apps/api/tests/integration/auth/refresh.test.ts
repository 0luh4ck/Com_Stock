import { errorResponseSchema, loginResponseSchema } from '@stock/shared';
import { expect, it } from 'vitest';
import { loginAs, postRefresh, readJson, refreshCookieOf } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();

it('fait tourner le jeton de refresh à chaque usage', async () => {
  const session = await loginAs(context().app, 'ADMIN');
  const response = await postRefresh(context().app, session.refreshCookie);
  const rotated = refreshCookieOf(response);
  expect(response.statusCode).toBe(200);
  expect(loginResponseSchema.parse(readJson(response)).accessToken).not.toBe('');
  expect(rotated).not.toBeNull();
  expect(rotated).not.toBe(session.refreshCookie);
});

it('révoque toute la famille quand un jeton déjà tourné est rejoué', async () => {
  const session = await loginAs(context().app, 'ADMIN');
  const rotated = refreshCookieOf(await postRefresh(context().app, session.refreshCookie)) ?? '';
  const replay = await postRefresh(context().app, session.refreshCookie);
  const afterReplay = await postRefresh(context().app, rotated);
  expect(replay.statusCode).toBe(401);
  expect(afterReplay.statusCode).toBe(401);
});

it('refuse la session après 30 minutes d inactivité', async () => {
  const session = await loginAs(context().app, 'ADMIN');
  context().clock.advanceMinutes(31);
  const response = await postRefresh(context().app, session.refreshCookie);
  expect(response.statusCode).toBe(401);
  expect(errorResponseSchema.parse(readJson(response)).error.code).toBe('SESSION_EXPIRED');
});

it('refuse l absence de cookie et efface le cookie', async () => {
  const response = await context().app.inject({ method: 'POST', url: '/api/v1/auth/refresh' });
  expect(response.statusCode).toBe(401);
  expect(response.headers['set-cookie']).toBeDefined();
});

it('stocke uniquement une empreinte du jeton de refresh', async () => {
  const session = await loginAs(context().app, 'ADMIN');
  const stored = await context().prisma.refreshToken.findFirst({
    where: { tokenHash: session.refreshCookie },
  });
  const count = await context().prisma.refreshToken.count();
  expect(stored).toBeNull();
  expect(count).toBe(1);
});

it('refuse le refresh d un utilisateur désactivé', async () => {
  const session = await loginAs(context().app, 'MANAGER');
  await context().prisma.user.updateMany({ data: { isActive: false } });
  const response = await postRefresh(context().app, session.refreshCookie);
  expect(response.statusCode).toBe(401);
});
