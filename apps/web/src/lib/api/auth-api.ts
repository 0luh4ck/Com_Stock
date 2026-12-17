import {
  loginResponseSchema,
  publicUserSchema,
  type LoginResponse,
  type PublicUser,
} from '@stock/shared';
import { apiRequest } from './api-client';
import { rawRequest } from './http-client';
import { setAccessToken } from './token-store';

export async function login(email: string, password: string): Promise<LoginResponse> {
  const session = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
    schema: loginResponseSchema,
  });
  setAccessToken(session.accessToken);
  return session;
}

export function fetchCurrentUser(): Promise<PublicUser> {
  return apiRequest('/auth/me', { schema: publicUserSchema });
}

export async function logout(): Promise<void> {
  await rawRequest('/auth/logout', 'POST', undefined).catch(() => null);
  setAccessToken(null);
}
