import { loginResponseSchema, type Role } from '@stock/shared';
import type { FastifyInstance, LightMyRequestResponse } from 'fastify';
import { emailOf, TEST_PASSWORD } from './accounts.js';
import { API, readJson, REFRESH_COOKIE, type Session } from './http-core.js';

export function postLogin(
  app: FastifyInstance,
  email: string,
  password: string,
  headers: Record<string, string> = {},
): Promise<LightMyRequestResponse> {
  return app.inject({
    method: 'POST',
    url: `${API}/auth/login`,
    payload: { email, password },
    headers,
  });
}

export function refreshCookieOf(response: LightMyRequestResponse): string | null {
  return response.cookies.find((cookie) => cookie.name === REFRESH_COOKIE)?.value ?? null;
}

export function postRefresh(
  app: FastifyInstance,
  cookieValue: string,
): Promise<LightMyRequestResponse> {
  return app.inject({
    method: 'POST',
    url: `${API}/auth/refresh`,
    cookies: { [REFRESH_COOKIE]: cookieValue },
  });
}

export async function loginAs(app: FastifyInstance, role: Role): Promise<Session> {
  const response = await postLogin(app, emailOf(role), TEST_PASSWORD);
  const body = loginResponseSchema.parse(readJson(response));
  return { accessToken: body.accessToken, refreshCookie: refreshCookieOf(response) ?? '' };
}
