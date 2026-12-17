import { randomBytes } from 'node:crypto';
import { SignJWT } from 'jose';
import { expect, it } from 'vitest';
import { API, bearer, loginAs, type Session } from '../support/http.js';
import { useTestApp } from '../support/use-test-app.js';

const context = useTestApp();

async function callMe(token: string): Promise<number> {
  const session: Session = { accessToken: token, refreshCookie: '' };
  const response = await context().app.inject({
    method: 'GET',
    url: `${API}/auth/me`,
    headers: bearer(session),
  });
  return response.statusCode;
}

it('refuse un jeton expiré', async () => {
  const session = await loginAs(context().app, 'ADMIN');
  context().clock.advanceMinutes(16);
  expect(await callMe(session.accessToken)).toBe(401);
});

it('refuse un jeton dont la signature est altérée', async () => {
  const session = await loginAs(context().app, 'ADMIN');
  expect(await callMe(`${session.accessToken}x`)).toBe(401);
});

it('refuse un jeton signé avec un autre secret', async () => {
  const user = await context().prisma.user.findFirstOrThrow();
  const key = new TextEncoder().encode(randomBytes(32).toString('hex'));
  const forged = await new SignJWT({ role: 'ADMIN' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setExpirationTime('1h')
    .sign(key);
  expect(await callMe(forged)).toBe(401);
});

it('refuse un jeton sans signature (alg none)', async () => {
  const encode = (value: object): string =>
    Buffer.from(JSON.stringify(value)).toString('base64url');
  const user = await context().prisma.user.findFirstOrThrow();
  const unsigned = `${encode({ alg: 'none', typ: 'JWT' })}.${encode({ sub: user.id, role: 'ADMIN' })}.`;
  expect(await callMe(unsigned)).toBe(401);
});

it('refuse une requête sans en-tête Authorization', async () => {
  const response = await context().app.inject({ method: 'GET', url: `${API}/auth/me` });
  expect(response.statusCode).toBe(401);
});
